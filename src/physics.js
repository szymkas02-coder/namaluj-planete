// Planeta physics: a two-dimensional energy balance model on a latitude-longitude map.
// No page code here, so the same file runs in the browser and in Node (tests/run-checks.mjs).
// Every number comes from SOURCES.md; the comment next to it names the source.
//
// Per pixel:  C dT/dt = Q (1 - albedo) - OLR(T, CO2, Tstrat) + F + heat from neighbours
// T in degrees C. Heat crosses pixel edges only (finite volume), so what leaves one pixel
// enters its neighbour. What spreads is the near-surface air's moist static energy,
// h/cp = T + (L/cp) r w*(T), with r the near-surface humidity of the painted surface
// (SCOPE.md §Amendments 2026-12-20, session 24): dry air over a desert holds less latent
// heat, so energy flows into it even where it is warmer. The step is implicit and solved
// in full (Newton's method, Model.step): the heat stored is the integral of the heat
// capacity from the old to the new temperature, and the outgoing heat and the spreading
// of h are those of the new state. Albedo and the stratosphere temperature come from the
// previous step. OLR is the PyRADS table in src/olr_table.js.

(function (root, factory) {
  const table = typeof module === 'object' && module.exports ? require('./olr_table.js') : root.PlanetaOLRTable;
  if (!table) throw new Error('src/olr_table.js must be loaded before src/physics.js');
  const api = factory(table);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Planeta = api;
})(typeof self !== 'undefined' ? self : this, function (TABLE) {
  'use strict';

  const YEAR = 3.156e7;     // s, used for North et al. 1981 heat capacities (SOURCES.md)
  const KELVIN = 273.15;    // 0 degrees C in K (definition)

  // Donohoe and Battisti 2011 eqs. 4-5, one layer that reflects R and absorbs A on each
  // pass, solved for R and A from global-mean fluxes: TOA incoming and reflected, surface
  // down and up. Returns { R, A }.
  function atmosphereFromFluxes(toaIn, toaUp, sfcDown, sfcUp) {
    const alb = sfcUp / sfcDown;
    const f = sfcDown / toaIn;            // = (1 - R - A) / (1 - alb R)
    const R = (toaUp / toaIn - alb * f * f) / (1 - alb * alb * f * f);
    const A = 1 - R - f * (1 - alb * R);
    return { R, A };
  }

  // Wild et al. 2019 Table 2 (CERES-EBAF reference), W/m2. The all-sky reflected flux is
  // that of 1964-1971 instead (albedo 0.304 x 340, Ellis and Vonder Haar 1976 annual table,
  // tools/albedo_1964_1971.py): the satellite months North's A and B were fitted to, so
  // sunlight and outgoing heat describe the same Earth (user, 2026-10-22).
  const CLEAR = atmosphereFromFluxes(340, 53, 247, 33);
  const ALLSKY = atmosphereFromFluxes(340, 103.3, 185, 25);

  const PARAMS = Object.freeze({
    A: 203.3, B: 2.09,               // W/m2, W/m2/C: North et al. 1981 eq. 7; now only for the
                                     //   exact-solution check (linearOLR) and the tools
    D: 0.649,                        // W/m2/C: North et al. 1981, below eq. 30; spreads T, now
                                     //   only for the exact-solution check (moist: false)
    D_MOIST: 0.3298,                 // W/m2/C: spreads h/cp; measured, CERES EBAF's implied
                                     //   transport over the observed gradient of h, 2000-2016,
                                     //   the ground's height counted in the observed h
                                     //   (tools/moist_diffusivity.py; user 2026-12-20)
    // Water vapour, as the table's PyRADS columns (pyrads/phys.py, tools/olr_pyrads/olr_column.py):
    // Clausius-Clapeyron with a constant latent heat, mixing ratio over 1 bar of dry air.
    L_VAP: 2.493e6,                  // J/kg: H2O.L_vaporization_TriplePoint
    CP_AIR: 1004,                    // J/kg/K: air.cp
    R_VAP: 1000 * 1.38065812e-23 * 6.022136736e23 / 18,   // J/kg/K: Rstar / H2O.MolecularWeight
    EPS_VAP: 18 / 28.97,             // H2O over air molecular weight
    E_TRIPLE: 611, T_TRIPLE: 273.15, // Pa, K: H2O.TriplePointP, H2O.TriplePointT
    P_DRY: 1e5,                      // Pa: the columns' dry air (ps_dry)
    C_LAND: 0.16 * 2.09 * YEAR,      // J/m2/C: North et al. 1981, C_L = 0.16 B years
    C_OCEAN: 4.7 * 2.09 * YEAR,      // J/m2/C: C_W = 4.7 B years (75 m mixed layer)
    S0_EARTH: 1361.0,                // W/m2: NASA NSSDCA Earth fact sheet
    OBLIQUITY_EARTH: 23.44,          // degrees: NASA NSSDCA Earth fact sheet
    R_CLEAR: CLEAR.R, ABS_CLEAR: CLEAR.A,   // cloud slider 0, global means for Earth
    R_ALLSKY: ALLSKY.R, ABS_ALLSKY: ALLSKY.A,   // cloud slider 1 (Earth's clouds)
    CLEAR_TAU: 0.12, CLEAR_G: 0,            // Cronin 2014 sect. 2: Rayleigh scattering,
    CLOUD_TAU: 3.92, CLOUD_G: 0.843,        //   cloudy sky and cloud fraction from ISCCP
    CLOUD_FRACTION: 0.686,                  //   (Rossow and Schiffer 1999)
    ICE_T_MID: 268 - KELVIN,         // C: Spiegel, Menou and Scharf 2008 Table 1,
    ICE_T_WIDTH: 5,                  // C:   albedo ~ tanh((T - 268 K) / 5 K)
    COVER: 0.2065,                   // black high-cloud cover for Earth's clouds: Wild et al.
                                     //   2019's 28 W/m2 over North et al. 1981's observed profile
                                     //   (tools/olr_pyrads/cover_refit.py, user 2026-10-26)
    STRAT_COOLING: 2.70,             // K per CO2 doubling: the stratosphere cools as CO2 rises,
                                     //   fitted to Etminan et al. 2016 (co2_forcing_compare.py)
    SIGMA: 5.670374419e-8,           // W/m2/K4: Stefan-Boltzmann (NIST CODATA), skin law
    T_EARTH_OBSERVED: 14.9,          // C: North et al. 1981 Table I, northern hemisphere
    CO2_REF: 322.5,                  // ppm: Mauna Loa (NOAA GML) over the 29 satellite months
                                     //   behind A and B (Ellis and Vonder Haar 1976 Table 1)
    N2O_REF: 294.9,                  // ppb: IPCC AR6 Annex III Table A3.1, the same months
    CO2_TODAY: 427.4,                // ppm: Mauna Loa (NOAA GML), mean of 2025
    CO2_MIN: 180, CO2_MAX: 2000,     // ppm: Etminan et al. 2016 Table 1, valid range
    ETMINAN_A1: -2.4e-7, ETMINAN_B1: 7.2e-4,   // W/m2/ppm2, W/m2/ppm: Etminan et al.
    ETMINAN_C1: -2.1e-4, ETMINAN_LOG: 5.36,    //   2016 Table 1, CO2 row
  });

  const SURFACE = Object.freeze({ OCEAN: 0, VEGETATION: 1, DESERT: 2, BARREN: 3 });
  const N_SURFACE = 4;
  // Row of ALBEDO_TABLE for every frozen pixel, land or ocean: snow-covered ice. Cold sea
  // ice keeps its snow (dry snow on sea ice 0.76-0.88, Light et al. 2022); the CERES-SARB
  // "sea ice" type (0.535) is darker than even bare melting ice (0.64).
  const ICE = 4;

  // Clear-sky broadband surface albedo at cos z = 0, 0.05, ..., 1 and precipitable water
  // 2.7 cm, from the CERES-SARB tables: tools/ceres_sarb_broadband_albedo.py --js-table.
  const ALBEDO_STEP = 0.05;
  const ALBEDO_TABLE = [
    [0.0990, 0.0951, 0.0915, 0.0881, 0.0852, 0.0827, 0.0803, 0.0781, 0.0761, 0.0741, 0.0723, 0.0703, 0.0684, 0.0667, 0.0650, 0.0634, 0.0619, 0.0605, 0.0591, 0.0578, 0.0565],   // IGBP 17 ocean water
    [0.2102, 0.2057, 0.2013, 0.1972, 0.1914, 0.1844, 0.1776, 0.1711, 0.1648, 0.1588, 0.1530, 0.1496, 0.1463, 0.1431, 0.1400, 0.1371, 0.1342, 0.1314, 0.1289, 0.1266, 0.1244],   // IGBP 5 mixed forest
    [0.4906, 0.4717, 0.4543, 0.4380, 0.4210, 0.4034, 0.3869, 0.3714, 0.3569, 0.3433, 0.3304, 0.3204, 0.3109, 0.3019, 0.2934, 0.2853, 0.2776, 0.2703, 0.2635, 0.2572, 0.2511],   // IGBP 16 barren/desert
    [0.3029, 0.2863, 0.2714, 0.2580, 0.2442, 0.2302, 0.2175, 0.2058, 0.1950, 0.1851, 0.1758, 0.1691, 0.1627, 0.1568, 0.1513, 0.1461, 0.1412, 0.1366, 0.1324, 0.1285, 0.1249],   // IGBP 18 tundra
    [0.8608, 0.8562, 0.8517, 0.8472, 0.8443, 0.8429, 0.8418, 0.8397, 0.8376, 0.8344, 0.8301, 0.8231, 0.8162, 0.8094, 0.8027, 0.7962, 0.7898, 0.7835, 0.7771, 0.7707, 0.7644],   // IGBP 15 permanent snow/ice
  ];

  function surfaceAlbedo(row, mu) {
    const tab = ALBEDO_TABLE[row];
    const x = Math.min(Math.max(mu, 0), 1) / ALBEDO_STEP;
    const i = Math.min(Math.floor(x), tab.length - 2);
    return tab[i] + (x - i) * (tab[i + 1] - tab[i]);
  }

  // Near-surface relative humidity by surface, measured (2 m air over land; ships' readings over
  // the sea, SOURCES.md): HadISDH land 4.6.1 and
  // marine 1.6.1 over the Earth preset's map, 2000-2016 (tools/hadisdh_humidity_by_type.py,
  // tools/hadisdh_humidity.json; user 2026-12-20). A frozen pixel keeps its surface's value.
  const NEAR_SURFACE_RH = Object.freeze([0.7953, 0.6615, 0.3929, 0.7441]);   // by SURFACE code

  // Latent heat of saturated near-surface air in temperature units, (L/cp) w*(T), and its
  // slope (per C), with T in C. Clausius-Clapeyron as the table's columns (PARAMS).
  function moistEnergy(T) {
    const p = PARAMS, Tk = T + KELVIN;
    const e = p.E_TRIPLE * Math.exp(-(p.L_VAP / p.R_VAP) * (1 / Tk - 1 / p.T_TRIPLE));
    const m = p.L_VAP / p.CP_AIR * p.EPS_VAP * e / p.P_DRY;
    return [m, m * p.L_VAP / (p.R_VAP * Tk * Tk)];
  }

  // Share of the pixel's albedo that is ice, from 0 (warm) to 1 (frozen).
  function iceFraction(T) {
    return 0.5 * (1 - Math.tanh((T - PARAMS.ICE_T_MID) / PARAMS.ICE_T_WIDTH));
  }

  // ln cosh(u), without overflow for large |u|.
  function lnCosh(u) { const a = Math.abs(u); return a + Math.log1p(Math.exp(-2 * a)) - Math.LN2; }

  // Heat taken up per square metre (J/m2) by ocean warming from T0 to T1 (C): the integral
  // of its heat capacity, which falls to land's as the ice share f grows (North et al.
  // 1981's C_L under ice): C = Co + f (Cl - Co), f = (1 - tanh u) / 2, u = (T - Tmid) / b,
  // so the integral is (Co + Cl)(T1 - T0) / 2 + (Co - Cl) b ln(cosh u1 / cosh u0) / 2.
  // Exact however far the ice share moves within a step. For a small change the log is
  // taken as log1p(cosh d - 1 + tanh u0 sinh d), d = u1 - u0, so it keeps its digits.
  function oceanHeatGain(T0, T1) {
    const p = PARAMS, Co = p.C_OCEAN, Cl = p.C_LAND, b = p.ICE_T_WIDTH;
    const u0 = (T0 - p.ICE_T_MID) / b, d = (T1 - T0) / b;
    const lnRatio = Math.abs(d) < 1
      ? Math.log1p(2 * Math.sinh(d / 2) ** 2 + Math.tanh(u0) * Math.sinh(d))
      : lnCosh(u0 + d) - lnCosh(u0);
    return 0.5 * (Co + Cl) * (T1 - T0) + 0.5 * (Co - Cl) * b * lnRatio;
  }

  // The temperature at which the ice share is `share` (inverse of iceFraction).
  function iceTemperature(share) {
    if (!(share > 0 && share < 1)) throw new RangeError('share must be between 0 and 1');
    return PARAMS.ICE_T_MID - PARAMS.ICE_T_WIDTH * Math.atanh(2 * share - 1);
  }

  // Cronin 2014 eq. 12 (Pierrehumbert 2010 eq. 5.38): albedo of a layer that scatters
  // without absorbing, optical thickness tau, asymmetry g, sunlight at cos z = mu
  // (Eddington, gamma = 3/4). Low sun means a longer path, so more is reflected.
  function scatteringAlbedo(mu, tau, g) {
    const gamma = 0.75, q = (1 - g) * gamma * tau;
    return ((0.5 - gamma * mu) * (1 - Math.exp(-tau / mu)) + q) / (1 + q);
  }

  // The air reflects R(mu) = k a(mu): the shape a(mu) from Cronin's clear and cloudy skies,
  // the level k set so that Earth's sunlight-weighted mean R equals R_CLEAR (slider 0) and
  // R_ALLSKY with Earth's cloud fraction (slider 1).
  function skyCalibration(grid) {
    const p = PARAMS, f0 = p.CLOUD_FRACTION;
    const { Q, mu } = annualInsolation(grid, p.S0_EARTH, p.OBLIQUITY_EARTH);
    let sq = 0, sClear = 0, sCloud = 0;
    for (let j = 0; j < grid.ny; j++) {
      const w = grid.area[j] * Q[j];
      sq += w;
      sClear += w * scatteringAlbedo(mu[j], p.CLEAR_TAU, p.CLEAR_G);
      sCloud += w * scatteringAlbedo(mu[j], p.CLOUD_TAU, p.CLOUD_G);
    }
    const kClear = p.R_CLEAR / (sClear / sq);
    const kCloud = (p.R_ALLSKY - (1 - f0) * p.R_CLEAR) / (f0 * sCloud / sq);
    return { kClear, kCloud };
  }

  // Etminan et al. 2016 Table 1: CO2 forcing (W/m2) from C0 to C (ppm). N is N2O (ppb);
  // the bracket takes the mean of its start and end values, both N2O_REF here.
  function co2Forcing(C, C0 = PARAMS.CO2_REF, N = PARAMS.N2O_REF) {
    const p = PARAMS;
    for (const c of [C, C0])
      if (!(c >= p.CO2_MIN && c <= p.CO2_MAX)) throw new RangeError('CO2 must be 180-2000 ppm (Etminan et al. 2016)');
    const d = C - C0;
    return (p.ETMINAN_A1 * d * d + p.ETMINAN_B1 * Math.abs(d) + p.ETMINAN_C1 * N + p.ETMINAN_LOG) * Math.log(C / C0);
  }

  // Donohoe and Battisti 2011 eq. 4: planetary albedo from surface albedo.
  function planetaryAlbedo(alb, R, A) {
    const t = 1 - R - A;
    return R + alb * t * t / (1 - R * alb);
  }

  // ---------- Outgoing heat: the PyRADS table (src/olr_table.js) ----------
  // Interpolation as agreed (SCOPE.md §Amendments, sessions 9, 10 and 12) and as
  // tools/olr_pyrads/export_table.py computes its checkpoints: over Tstrat in the Planck
  // radiance at 667 cm-1, over CO2 linear in ln CO2, over the surface temperature a cubic.

  // Dense Gaussian elimination with partial pivoting (systems of 18 or fewer here).
  function gauss(A, r) {
    const n = r.length;
    for (let c = 0; c < n; c++) {
      let piv = c;
      for (let i = c + 1; i < n; i++) if (Math.abs(A[i][c]) > Math.abs(A[piv][c])) piv = i;
      [A[c], A[piv]] = [A[piv], A[c]]; [r[c], r[piv]] = [r[piv], r[c]];
      for (let i = c + 1; i < n; i++) {
        const f = A[i][c] / A[c][c];
        for (let j = c; j < n; j++) A[i][j] -= f * A[c][j];
        r[i] -= f * r[c];
      }
    }
    const x = new Float64Array(n);
    for (let i = n - 1; i >= 0; i--) {
      let s = r[i];
      for (let j = i + 1; j < n; j++) s -= A[i][j] * x[j];
      x[i] = s / A[i][i];
    }
    return x;
  }

  // Cubic spline through (x, y), 4 nodes or more, with not-a-knot ends (the third derivative
  // continuous at the second and the last but one node; scipy's CubicSpline default).
  // Returns the second derivatives at the nodes.
  function splineM(x, y) {
    const n = x.length, h = [], A = [], r = new Float64Array(n);
    for (let i = 0; i < n - 1; i++) h.push(x[i + 1] - x[i]);
    for (let i = 0; i < n; i++) A.push(new Float64Array(n));
    A[0][0] = h[1]; A[0][1] = -(h[0] + h[1]); A[0][2] = h[0];
    A[n - 1][n - 3] = h[n - 2]; A[n - 1][n - 2] = -(h[n - 3] + h[n - 2]); A[n - 1][n - 1] = h[n - 3];
    for (let i = 1; i < n - 1; i++) {
      A[i][i - 1] = h[i - 1]; A[i][i] = 2 * (h[i - 1] + h[i]); A[i][i + 1] = h[i];
      r[i] = 6 * ((y[i + 1] - y[i]) / h[i] - (y[i] - y[i - 1]) / h[i - 1]);
    }
    return gauss(A, r);
  }

  // Value and slope of the spline at t, written to SPL[0] and SPL[1]; straight lines beyond
  // the end nodes (only states past an event are ever computed there).
  const SPL = new Float64Array(2);
  function splineAt(x, y, M, t) {
    const n = x.length, out = t < x[0] || t > x[n - 1];
    const c = Math.min(Math.max(t, x[0]), x[n - 1]);
    let i = 0, hi = n - 2;
    while (i < hi) { const m = (i + hi + 1) >> 1; if (x[m] <= c) i = m; else hi = m - 1; }
    const h = x[i + 1] - x[i], a = x[i + 1] - c, b = c - x[i];
    const v = M[i] * a * a * a / (6 * h) + M[i + 1] * b * b * b / (6 * h)
      + (y[i] / h - M[i] * h / 6) * a + (y[i + 1] / h - M[i + 1] * h / 6) * b;
    const d = -M[i] * a * a / (2 * h) + M[i + 1] * b * b / (2 * h)
      - (y[i] / h - M[i] * h / 6) + (y[i + 1] / h - M[i + 1] * h / 6);
    SPL[0] = out ? v + d * (t - c) : v;
    SPL[1] = d;
  }

  // Weights w with spline(t) = sum w[i] y[i] for any y on the nodes x.
  function splineWeights(x, t) {
    return x.map((_, i) => {
      const e = x.map((_, j) => +(i === j));
      splineAt(x, e, splineM(x, e), t);
      return SPL[0];
    });
  }

  const OLR_TS = TABLE.Ts, OLR_CO2 = TABLE.co2, OLR_TST = TABLE.Tstrat, ANVIL = TABLE.anvil;
  const LN_CO2 = OLR_CO2.map(Math.log);
  // Planck radiance at 667 cm-1, the centre of the CO2 band, up to a constant (c2 = 1.4388 cm K)
  const B667 = t => 1 / Math.expm1(1.4388 * 667 / t);
  const TST_B = OLR_TST.map(B667);
  const N_LOW = OLR_TST.filter(t => t <= ANVIL).length;      // Tstrat nodes up to the anvil
  if (OLR_TS.indexOf(ANVIL) < 0 || N_LOW < 4 || OLR_TST.length !== N_LOW + 1) throw new Error('unexpected table layout');

  // The table at one CO2 (ppm) and Tstrat (K, inside 125-230) as curves over the surface
  // temperature: clear-sky OLR and the trapped heat as splines, the CO2 frost margin as a
  // line. The trap is zero up to the cloud top, max(anvil, Tstrat), and a spline from zero
  // there through the nodes above it, as tools/olr_pyrads/cover_refit.py, which fitted the
  // cover: the nodes at or below the top are all zero, and a spline through them swung below
  // zero between them (outside review 2026-12-20, finding 15).
  function tableCurves(co2, tstrat) {
    const L = Math.log(co2);
    let i = 0;
    while (i < LN_CO2.length - 2 && L >= LN_CO2[i + 1]) i++;
    const u = (L - LN_CO2[i]) / (LN_CO2[i + 1] - LN_CO2[i]);
    const b = B667(tstrat), nT = OLR_TS.length;
    const wClear = splineWeights(TST_B, b);
    let wTrap;
    if (tstrat <= ANVIL) wTrap = [...splineWeights(TST_B.slice(0, N_LOW), b), 0];
    else {   // above the anvil temperature the cloud top follows Tstrat: a straight line
      const v = (b - TST_B[N_LOW - 1]) / (TST_B[N_LOW] - TST_B[N_LOW - 1]);
      wTrap = OLR_TST.map((_, s) => s === N_LOW ? v : s === N_LOW - 1 ? 1 - v : 0);
    }
    let k = 0;
    while (k < OLR_TST.length - 2 && tstrat >= OLR_TST[k + 1]) k++;
    const v = (tstrat - OLR_TST[k]) / (OLR_TST[k + 1] - OLR_TST[k]);
    const clear = new Float64Array(nT), trap = new Float64Array(nT), frost = new Float64Array(nT);
    for (const [j, wc] of [[i, 1 - u], [i + 1, u]]) {
      for (let n = 0; n < nT; n++) {
        for (let s = 0; s < OLR_TST.length; s++) {
          clear[n] += wc * wClear[s] * TABLE.clear[s][j][n];
          trap[n] += wc * wTrap[s] * TABLE.trap[s][j][n];
        }
        frost[n] += wc * ((1 - v) * TABLE.frost[k][j][n] + v * TABLE.frost[k + 1][j][n]);
      }
    }
    const top = Math.max(ANVIL, tstrat), trapX = [top], trapY = [0];
    for (let n = 0; n < nT; n++) if (OLR_TS[n] > top) { trapX.push(OLR_TS[n]); trapY.push(trap[n]); }
    return { clear, clearM: splineM(OLR_TS, clear), top, trapX, trapY, trapM: splineM(trapX, trapY), frost };
  }

  // Clear-sky OLR, its slope, trapped heat, its slope, frost margin at surface temperature
  // ts (K), into out[0..4].
  function curvesAt(c, ts, out) {
    splineAt(OLR_TS, c.clear, c.clearM, ts);
    out[0] = SPL[0]; out[1] = SPL[1];
    if (ts > c.top) { splineAt(c.trapX, c.trapY, c.trapM, ts); out[2] = SPL[0]; out[3] = SPL[1]; }
    else { out[2] = 0; out[3] = 0; }
    const n = OLR_TS.length, t = Math.min(Math.max(ts, OLR_TS[0]), OLR_TS[n - 1]);
    let i = 0;
    while (i < n - 2 && t >= OLR_TS[i + 1]) i++;
    out[4] = c.frost[i] + (t - OLR_TS[i]) / (OLR_TS[i + 1] - OLR_TS[i]) * (c.frost[i + 1] - c.frost[i]);
  }

  // The table at one CO2 and Tstrat, for the checks: [clear, its slope, trap, its slope,
  // frost margin] at a surface temperature ts (K), or a list of such rows for a list of ts.
  function tableAt(ts, co2, tstrat) {
    const c = tableCurves(co2, tstrat), row = t => { const out = new Float64Array(5); curvesAt(c, t, out); return Array.from(out); };
    return Array.isArray(ts) ? ts.map(row) : row(ts);
  }

  // Rows of equal latitude width, columns of equal longitude width. Areas on the unit sphere.
  function makeGrid(nx, ny) {
    if (!(nx >= 3 && ny >= 2)) throw new RangeError('grid too small');
    const dlon = 2 * Math.PI / nx, dlat = Math.PI / ny;
    const latEdge = new Float64Array(ny + 1), sinEdge = new Float64Array(ny + 1);
    for (let j = 0; j <= ny; j++) {
      latEdge[j] = -Math.PI / 2 + j * dlat;
      sinEdge[j] = j === 0 ? -1 : j === ny ? 1 : Math.sin(latEdge[j]);
    }
    const lat = new Float64Array(ny), area = new Float64Array(ny);
    const kEW = new Float64Array(ny), kNS = new Float64Array(ny + 1);
    for (let j = 0; j < ny; j++) {
      lat[j] = (latEdge[j] + latEdge[j + 1]) / 2;
      area[j] = dlon * (sinEdge[j + 1] - sinEdge[j]);
      kEW[j] = dlat / (dlon * Math.cos(lat[j]));                 // edge length / distance
    }
    for (let j = 1; j < ny; j++) kNS[j] = dlon * Math.cos(latEdge[j]) / dlat;   // 0 at the poles
    return { nx, ny, n: nx * ny, dlon, dlat, latEdge, sinEdge, lat, area, kEW, kNS };
  }

  // Annual-mean sunlight per row on a circular orbit, and the sunlight-weighted cos z.
  // Daily mean from Rose's "Insolation" notes: Q = (S/pi)(h0 sin(lat) sin(dec) +
  // cos(lat) cos(dec) sin(h0)), cos h0 = -tan(lat) tan(dec); sin(dec) = sin(tilt) sin(L),
  // L the solar longitude, which moves at a steady rate on a circular orbit.
  function annualInsolation(grid, S, obliquityDeg, nsub = 16, nL = 720) {
    const se = Math.sin(obliquityDeg * Math.PI / 180);
    const Q = new Float64Array(grid.ny), mu = new Float64Array(grid.ny);
    for (let j = 0; j < grid.ny; j++) {
      let s1 = 0, s2 = 0;
      const x0 = grid.sinEdge[j], dx = (grid.sinEdge[j + 1] - x0) / nsub;
      for (let q = 0; q < nsub; q++) {
        const x = x0 + (q + 0.5) * dx, cl = Math.sqrt(1 - x * x);   // equal-area samples
        for (let k = 0; k < nL; k++) {
          const sd = se * Math.sin((k + 0.5) * 2 * Math.PI / nL), cd = Math.sqrt(1 - sd * sd);
          const a = x * sd, b = cl * cd;
          const c = b > 0 ? -a / b : (a > 0 ? -Infinity : Infinity);
          const h0 = c >= 1 ? 0 : c <= -1 ? Math.PI : Math.acos(c);
          const sh = Math.sin(h0);
          s1 += a * h0 + b * sh;                                      // pi * daily mean cos z
          s2 += a * a * h0 + 2 * a * b * sh + b * b * (h0 / 2 + Math.sin(2 * h0) / 4);
        }
      }
      Q[j] = S * s1 / (Math.PI * nsub * nL);
      mu[j] = s1 > 0 ? s2 / s1 : 0;
    }
    return { Q, mu };
  }

  // A step's energy equation is solved until no pixel is off by more than this (W/m2),
  // far below any flux the page shows (Model.step).
  const STEP_TOL = 1e-10;
  // A Newton step is kept while the energy's slope along it has not turned uphill by more than
  // this share of its starting (downhill) slope (Model.step).
  const LS_SIGMA = 0.8;

  // Cholesky of a symmetric banded matrix in place. band[k*(p+1) + m] holds M(k, k-m).
  function choleskyBand(n, p, band) {
    const w = p + 1;
    for (let k = 0; k < n; k++) {
      const rk = k * w, l0 = Math.max(0, k - p);
      for (let j = l0; j <= k; j++) {
        const rj = j * w;
        let s = band[rk + k - j];
        for (let l = l0; l < j; l++) s -= band[rk + k - l] * band[rj + j - l];
        if (j < k) band[rk + k - j] = s / band[rj];
        else {
          if (!(s > 0)) throw new Error('matrix not positive definite');
          band[rk] = Math.sqrt(s);
        }
      }
    }
  }

  function solveBand(n, p, band, b, x) {
    const w = p + 1;
    for (let k = 0; k < n; k++) {
      let s = b[k];
      for (let l = Math.max(0, k - p); l < k; l++) s -= band[k * w + k - l] * x[l];
      x[k] = s / band[k * w];
    }
    for (let k = n - 1; k >= 0; k--) {
      let s = x[k];
      for (let i = k + 1; i <= Math.min(n - 1, k + p); i++) s -= band[i * w + i - k] * x[i];
      x[k] = s / band[k * w];
    }
  }

  class Model {
    // opts: initialT (C, number or array, required), nx, ny, surface (Uint8Array of
    // SURFACE codes), solarConstant (W/m2), obliquity (degrees), cloud (0 = clear sky,
    // 1 = Earth's clouds), co2 (ppm, 180-2000), forcing (W/m2, global, added to the
    // CO2's own effect), localForcing (W/m2 per pixel).
    // For the checks only: ice (false turns the ice albedo off), insolation (W/m2 per
    // row instead of the orbit), albedo (one planetary albedo everywhere), linearOLR
    // (true: North's A + B T instead of the table, for the exact solution), moist (false:
    // spread T with North's D instead of h with D_MOIST, for the exact solution).
    constructor(opts) {
      const nx = opts.nx ?? 72, ny = opts.ny ?? 36;
      this.grid = makeGrid(nx, ny);
      const n = this.grid.n;
      this.surface = opts.surface ? Uint8Array.from(opts.surface) : new Uint8Array(n);
      if (this.surface.length !== n) throw new RangeError('surface has the wrong size');
      for (const s of this.surface) if (!(s < N_SURFACE)) throw new RangeError('unknown surface type ' + s);
      if (opts.initialT === undefined) throw new RangeError('initialT is required');
      this.T = new Float64Array(n);
      if (typeof opts.initialT === 'number') this.T.fill(opts.initialT);
      else this.T.set(opts.initialT);
      this.cloud = opts.cloud ?? 1;
      this.setCO2(opts.co2 ?? PARAMS.CO2_REF);
      this.linearOLR = opts.linearOLR ?? false;
      this.moist = opts.moist ?? true;
      this.forcing = opts.forcing ?? 0;
      this.localForcing = opts.localForcing ? Float64Array.from(opts.localForcing) : null;
      this.ice = opts.ice ?? true;
      this.albedoOverride = opts.albedo ?? null;
      this.insolationOverride = opts.insolation ? Float64Array.from(opts.insolation) : null;
      this.sky = skyCalibration(this.grid);
      this.setSun(opts.solarConstant ?? PARAMS.S0_EARTH, opts.obliquity ?? PARAMS.OBLIQUITY_EARTH);
      this.time = 0;
      this.lastBudget = null;
      this._band = new Float64Array(n * (nx + 1));
      this._next = new Float64Array(n);
      this._C = new Float64Array(n);
      this._absorbed = new Float64Array(n);
      this._olr = new Float64Array(n);
      this._slope = new Float64Array(n);
      this._h = new Float64Array(n);
      this._hSlope = new Float64Array(n);
      this._gain = new Float64Array(n);
      this._try = new Float64Array(n);
      this._res = new Float64Array(n);
      this._resTry = new Float64Array(n);
      this._dx = new Float64Array(n);
      this._diag = new Float64Array(n);
      this._cgR = new Float64Array(n); this._cgZ = new Float64Array(n);
      this._cgD = new Float64Array(n); this._cgQ = new Float64Array(n);
      this._factorDt = 0;   // dt of the Cholesky factor held in _band, 0 = none
      this._curves = null; this._curvesKey = '';
    }

    // Near-surface moist static energy over cp (C) of every pixel at temperatures T, and
    // its slope dh/dT; with moist false, h = T. The humidity follows the painted surface.
    moistStaticEnergy(T, h, slope) {
      for (let k = 0; k < this.grid.n; k++) {
        if (!this.moist) { h[k] = T[k]; slope[k] = 1; continue; }
        const r = NEAR_SURFACE_RH[this.surface[k]], [m, dm] = moistEnergy(T[k]);
        h[k] = T[k] + r * m;
        slope[k] = 1 + r * dm;
      }
    }

    setCO2(c) {
      if (!(c >= OLR_CO2[0] && c <= OLR_CO2[OLR_CO2.length - 1])) throw new RangeError('CO2 must be 180-2000 ppm');
      this.co2 = c;
    }

    // Global-mean sunlight absorbed (W/m2) from a per-pixel field.
    meanAbsorbed(absorbed) {
      const g = this.grid;
      let s = 0;
      for (let k = 0; k < g.n; k++) s += g.area[Math.floor(k / g.nx)] * absorbed[k];
      return s / (4 * Math.PI);
    }

    // Stratosphere temperature (K): the skin law (Leconte et al. 2013) from the planet's
    // mean absorbed sunlight, cooled as CO2 rises (SCOPE.md §Amendments, 2026-10-26).
    stratosphere(absorbedMean, co2 = this.co2) {
      return Math.pow(absorbedMean / (2 * PARAMS.SIGMA), 0.25) - PARAMS.STRAT_COOLING * Math.log2(co2 / PARAMS.CO2_REF);
    }

    // Outgoing heat (W/m2) of every pixel at temperatures T (C), with its slope (W/m2/C)
    // and the CO2 frost margin (K) if arrays are given. The cloud slider scales the black
    // high-cloud cover. Tstrat outside the table is held at its edge (an event fires there).
    outgoing(T, tstrat, co2, olr, slope, frost) {
      const n = this.grid.n;
      if (this.linearOLR) {
        for (let k = 0; k < n; k++) {
          olr[k] = PARAMS.A + PARAMS.B * T[k];
          if (slope) slope[k] = PARAMS.B;
          if (frost) frost[k] = Infinity;
        }
        return;
      }
      const ts = Math.min(Math.max(tstrat, OLR_TST[0]), OLR_TST[OLR_TST.length - 1]);
      const key = co2 + ' ' + ts;
      if (key !== this._curvesKey) { this._curves = tableCurves(co2, ts); this._curvesKey = key; }
      const c = this._curves, cover = this.cloud * PARAMS.COVER, out = new Float64Array(5);
      for (let k = 0; k < n; k++) {
        curvesAt(c, T[k] + KELVIN, out);
        olr[k] = out[0] - cover * out[2];
        if (slope) slope[k] = out[1] - cover * out[3];
        if (frost) frost[k] = out[4];
      }
    }

    setSun(solarConstant, obliquity) {
      if (!(solarConstant > 0)) throw new RangeError('solar constant must be positive');
      if (!(obliquity >= 0 && obliquity <= 90)) throw new RangeError('obliquity must be 0-90 degrees');
      this.solarConstant = solarConstant;
      this.obliquity = obliquity;
      this.sun = annualInsolation(this.grid, solarConstant, obliquity);
      if (this.insolationOverride) this.sun.Q = this.insolationOverride;
      const p = PARAMS, ny = this.grid.ny;
      this.sun.rClear = new Float64Array(ny);
      this.sun.rCloud = new Float64Array(ny);
      for (let j = 0; j < ny; j++) {
        this.sun.rClear[j] = this.sky.kClear * scatteringAlbedo(this.sun.mu[j], p.CLEAR_TAU, p.CLEAR_G);
        this.sun.rCloud[j] = this.sky.kCloud * scatteringAlbedo(this.sun.mu[j], p.CLOUD_TAU, p.CLOUD_G);
      }
    }

    // Sunlight absorbed (W/m2) and heat capacity of every pixel at temperatures T.
    surfaceState(T, absorbed, C) {
      const { nx, ny } = this.grid;
      if (!(this.cloud >= 0 && this.cloud <= 1)) throw new RangeError('cloud must be 0-1');
      const A = PARAMS.ABS_CLEAR + this.cloud * (PARAMS.ABS_ALLSKY - PARAMS.ABS_CLEAR);
      const cf = this.cloud * PARAMS.CLOUD_FRACTION;
      for (let j = 0; j < ny; j++) {
        const Q = this.sun.Q[j], mu = this.sun.mu[j];
        const R = this.sun.rClear[j] + cf * (this.sun.rCloud[j] - this.sun.rClear[j]);
        if (!(R >= 0 && R + A < 1)) throw new Error('atmosphere reflects and absorbs more than all sunlight');
        for (let i = 0; i < nx; i++) {
          const k = j * nx + i, s = this.surface[k], ocean = s === SURFACE.OCEAN;
          const f = this.ice ? iceFraction(T[k]) : 0;
          let alb;
          if (this.albedoOverride !== null) alb = this.albedoOverride;
          else {
            const warm = surfaceAlbedo(s, mu), cold = surfaceAlbedo(ICE, mu);
            alb = planetaryAlbedo(warm + f * (cold - warm), R, A);
          }
          absorbed[k] = Q * (1 - alb);
          C[k] = ocean ? PARAMS.C_OCEAN + f * (PARAMS.C_LAND - PARAMS.C_OCEAN) : PARAMS.C_LAND;
        }
      }
    }

    // Residual of the step's energy equation (W, per pixel on the unit sphere) at the
    // temperatures X, from the step's start this.T: heat stored since the start plus
    // outgoing heat, minus sunlight Q, forcing and the heat spread in from the neighbours.
    // The new state is where it is zero on every pixel. Leaves the outgoing heat, its
    // slope, h, its slope, the heat capacity and the heat gained at X in this._olr,
    // _slope, _h, _hSlope, _C and _gain. Returns the largest residual in units of each
    // pixel's tolerance (1 or less: solved): STEP_TOL per area, or the rounding of the
    // pixel's own terms where that is larger (near the poles the spreading terms are large
    // against the pixel's area, so the last digits of h decide there).
    residual(X, dt, Q, tstrat, R) {
      const g = this.grid, { nx, ny } = g, D = this.moist ? PARAMS.D_MOIST : PARAMS.D, p = PARAMS;
      const T = this.T, olr = this._olr, s = this._slope, h = this._h, hs = this._hSlope;
      const C = this._C, gain = this._gain, Floc = this.localForcing, EPS = 8 * Number.EPSILON;
      this.outgoing(X, tstrat, this.co2, olr, s);
      this.moistStaticEnergy(X, h, hs);
      let worst = 0;
      for (let j = 0; j < ny; j++) {
        const a = g.area[j], ew = D * g.kEW[j], ns = D * g.kNS[j], nn = D * g.kNS[j + 1];
        for (let i = 0; i < nx; i++) {
          const k = j * nx + i, hk = h[k], hw = h[i > 0 ? k - 1 : k + nx - 1], he = h[i < nx - 1 ? k + 1 : k - nx + 1];
          let cMax;
          if (this.surface[k] !== SURFACE.OCEAN) { C[k] = cMax = p.C_LAND; gain[k] = p.C_LAND * (X[k] - T[k]); }
          else if (!this.ice) { C[k] = cMax = p.C_OCEAN; gain[k] = p.C_OCEAN * (X[k] - T[k]); }
          else { C[k] = p.C_OCEAN + iceFraction(X[k]) * (p.C_LAND - p.C_OCEAN); cMax = p.C_OCEAN; gain[k] = oceanHeatGain(T[k], X[k]); }
          const F = this.forcing + (Floc ? Floc[k] : 0);
          let spread = ew * ((hw - hk) + (he - hk)), size = ew * (Math.abs(hw) + Math.abs(he) + 2 * Math.abs(hk));
          if (j > 0) { spread += ns * (h[k - nx] - hk); size += ns * (Math.abs(h[k - nx]) + Math.abs(hk)); }
          if (j < ny - 1) { spread += nn * (h[k + nx] - hk); size += nn * (Math.abs(h[k + nx]) + Math.abs(hk)); }
          R[k] = a * (gain[k] / dt + olr[k] - Q[k] - F) - spread;
          // Rounding of every term, and of X itself through the equation's slope.
          size += a * (cMax * (Math.abs(X[k]) + Math.abs(T[k]) + 10) / dt + Math.abs(olr[k]) + Math.abs(Q[k]) + Math.abs(F))
            + (a * s[k] + (2 * ew + ns + nn) * hs[k]) * Math.abs(X[k]);
          worst = Math.max(worst, Math.abs(R[k]) / (a * STEP_TOL + EPS * size));
        }
      }
      return worst;
    }

    // The residual's Jacobian, in the unknowns x = hs dT (the change of h), where it is
    // symmetric: storage and outgoing heat a (C/dt + s)/hs on the diagonal, which this
    // writes into c for the state of the last residual call, and spreading D k between
    // neighbours, the same for every state. Positive definite: C, s (table check 12) and hs
    // are positive.
    jacobianDiagonal(dt, c) {
      const g = this.grid, { nx, ny } = g, C = this._C, s = this._slope, hs = this._hSlope;
      for (let j = 0; j < ny; j++) {
        const a = g.area[j];
        for (let i = 0; i < nx; i++) { const k = j * nx + i; c[k] = a * (C[k] / dt + s[k]) / hs[k]; }
      }
    }

    // out = J v, the Jacobian with diagonal part c.
    applyJacobian(c, v, out) {
      const g = this.grid, { nx, ny } = g, D = this.moist ? PARAMS.D_MOIST : PARAMS.D;
      for (let j = 0; j < ny; j++) {
        const ew = D * g.kEW[j], ns = D * g.kNS[j], nn = D * g.kNS[j + 1];
        for (let i = 0; i < nx; i++) {
          const k = j * nx + i, vk = v[k];
          let y = c[k] * vk + ew * (2 * vk - v[i > 0 ? k - 1 : k + nx - 1] - v[i < nx - 1 ? k + 1 : k - nx + 1]);
          if (j > 0) y += ns * (vk - v[k - nx]);
          if (j < ny - 1) y += nn * (vk - v[k + nx]);
          out[k] = y;
        }
      }
    }

    // Cholesky factor of the Jacobian with diagonal part c, into this._band.
    factor(dt, c) {
      const g = this.grid, { nx, ny, n } = g, p = nx, w = p + 1, band = this._band;
      const D = this.moist ? PARAMS.D_MOIST : PARAMS.D;
      band.fill(0);
      for (let j = 0; j < ny; j++) {
        const ew = D * g.kEW[j], ns = D * g.kNS[j], nn = D * g.kNS[j + 1];
        for (let i = 0; i < nx; i++) {
          const k = j * nx + i;
          band[k * w] = c[k] + 2 * ew + ns + nn;
          if (i > 0) band[k * w + 1] = -ew;                 // west neighbour
          if (i === nx - 1) band[k * w + nx - 1] = -ew;     // wraps to column 0
          if (j > 0) band[k * w + nx] = -ns;                // south neighbour
        }
      }
      this._factorDt = 0;
      choleskyBand(n, p, band);
      this._factorDt = dt;
    }

    // Solves J y = b (J with diagonal part c) by conjugate gradients, preconditioned by the
    // Cholesky factor held in _band: the Jacobian of an earlier state, which differs only on
    // the diagonal, so a few iterations reach the answer. Returns the iterations taken, or
    // -1 if maxIt leave the residual above rtol times b. The defaults ask only for a rough
    // Newton direction (an inexact Newton method): the step still drives the full residual
    // to STEP_TOL, so they change the speed, not the answer. Timed on the Earth preset,
    // one step per frame as on the page, 2026-12-20: steps of a year or a month took a
    // median 8 to 14 ms against 16 to 17 ms with the step solved as a straight line;
    // tighter settings took longer.
    conjugateGradient(c, b, y, rtol = 1e-3, maxIt = 3) {
      const n = this.grid.n, p = this.grid.nx, r = this._cgR, z = this._cgZ, d = this._cgD, q = this._cgQ;
      let bb = 0;
      for (let k = 0; k < n; k++) { y[k] = 0; r[k] = b[k]; bb += b[k] * b[k]; }
      if (bb === 0) return 0;
      solveBand(n, p, this._band, r, z);
      let rz = 0;
      for (let k = 0; k < n; k++) { d[k] = z[k]; rz += r[k] * z[k]; }
      for (let it = 1; it <= maxIt; it++) {
        this.applyJacobian(c, d, q);
        let dq = 0;
        for (let k = 0; k < n; k++) dq += d[k] * q[k];
        const alpha = rz / dq;
        let rr = 0;
        for (let k = 0; k < n; k++) { y[k] += alpha * d[k]; r[k] -= alpha * q[k]; rr += r[k] * r[k]; }
        if (rr <= rtol * rtol * bb) return it;
        solveBand(n, p, this._band, r, z);
        let rzNew = 0;
        for (let k = 0; k < n; k++) rzNew += r[k] * z[k];
        const beta = rzNew / rz;
        rz = rzNew;
        for (let k = 0; k < n; k++) d[k] = z[k] + beta * d[k];
      }
      return -1;
    }

    // One implicit step of dt seconds. Returns the largest temperature change (C).
    // The new state solves the full energy equation (residual) by Newton's method. Each
    // Newton direction comes from conjugate gradients preconditioned by a Cholesky factor
    // kept from earlier steps, and from a factor taken afresh at the current state when that
    // does not converge, when dt is more than twice off the factor's, or when the line search
    // refuses the conjugate-gradient direction. In the unknowns h the equation is the
    // gradient of a strictly convex energy, so the step has one solution for any dt, and a
    // Newton step is halved until the energy's slope along it, R . dh, has not turned uphill
    // by more than LS_SIGMA of its downhill start (no residual norm serves: next to the
    // poles a full Newton step can raise every norm and still be right; outside review of
    // the solver, 2026-12-20). So a pixel painted far from its neighbours' temperature
    // cannot overshoot: the iteration ends only where storage, outgoing heat and spreading
    // balance at the new state.
    step(dt) {
      if (!(dt > 0)) throw new RangeError('dt must be positive');
      const g = this.grid, { nx, n } = g, p = nx, Q = this._absorbed, T = this.T, hs = this._hSlope;
      let X = this._next, Xt = this._try, R = this._res, Rt = this._resTry;
      const dx = this._dx, c = this._diag, Floc = this.localForcing, dh = this._cgZ;
      this.surfaceState(T, Q, this._C);
      const tstrat = this.stratosphere(this.meanAbsorbed(Q));
      X.set(T);
      let worst = this.residual(X, dt, Q, tstrat, R), evaluations = 1, factors = 0, cg = 0, exact = false;
      while (worst > 1) {
        this.jacobianDiagonal(dt, c);
        for (let k = 0; k < n; k++) Rt[k] = -R[k];
        const f = this._factorDt / dt, it = !exact && f > 0.5 && f < 2 ? this.conjugateGradient(c, Rt, dx) : -1;
        const wasCG = it >= 0;
        if (wasCG) cg += it;
        else { this.factor(dt, c); factors++; solveBand(n, p, this._band, Rt, dx); }
        exact = false;
        // The equation is the gradient of a convex energy in h (its Jacobian is symmetric and
        // positive definite), so a direction is judged by the energy's slope along it, R . dh:
        // negative at the start, and the step is kept while that slope has not turned far uphill.
        let size = 0, g0 = 0;
        for (let k = 0; k < n; k++) { g0 += R[k] * dx[k]; dh[k] = dx[k]; dx[k] /= hs[k]; size = Math.max(size, Math.abs(dx[k]) / (1 + Math.abs(X[k]))); }
        if (size < 1e-14) break;   // the change is below the last digit of every temperature
        let lambda = 1, wt, ok = false;
        for (let halving = 0; halving <= 40; halving++, lambda *= 0.5) {
          for (let k = 0; k < n; k++) Xt[k] = X[k] + lambda * dx[k];
          wt = this.residual(Xt, dt, Q, tstrat, Rt); evaluations++;
          if (worst < 100) { ok = wt < worst; break; }
          let g = 0;
          for (let k = 0; k < n; k++) g += Rt[k] * dh[k];
          if (wt <= 1 || g <= -LS_SIGMA * g0) { ok = true; break; }
          if (wasCG) break;
        }
        if (ok) { [X, Xt] = [Xt, X]; [R, Rt] = [Rt, R]; worst = wt; }
        else if (wasCG && worst >= 100) { this.residual(X, dt, Q, tstrat, R); evaluations++; exact = true; continue; }
        else if (worst < 100) {   // Newton's own full step gains nothing this close: rounding decides
          this.residual(X, dt, Q, tstrat, R); evaluations++; break;
        }
        else throw new Error(`the step did not converge: residual ${worst.toExponential(2)} times the tolerance`);
        if (evaluations > 400) throw new Error(`the step did not converge in ${evaluations} evaluations`);
      }

      // Energy budget: heat stored (the integral of the heat capacity) must equal the net
      // flux at the top, summed over the planet (spreading only moves heat, so it cancels).
      // The difference is what the solver leaves of the residual.
      let stored = 0, net = 0, maxChange = 0;
      for (let k = 0; k < n; k++) {
        const a = g.area[Math.floor(k / nx)];
        stored += a * this._gain[k] / dt;
        net += a * (Q[k] - this._olr[k] + this.forcing + (Floc ? Floc[k] : 0));
        maxChange = Math.max(maxChange, Math.abs(X[k] - T[k]));
      }
      const total = 4 * Math.PI;
      this.lastBudget = { stored: stored / total, net: net / total, residual: (stored - net) / total, evaluations, factors, cg };
      T.set(X);
      this.time += dt;
      return maxChange;
    }

    // One step of dt that never ends past a limit. If the step would end with an event,
    // its length is halved towards the crossing (bisection, always from the same start)
    // and the model stops at the last valid state, so a thaw that crosses a limit within
    // one step is not thrown away. Shorter steps here only find the crossing; stability
    // never needs them (the step is implicit). Returns { event, taken (s), over } where
    // over is the diagnostics of the shortest step found past the limit, and event the
    // first of its events: the limit crossed first, even when the full step crossed two.
    // The state returned is the very one tested within the limits (kept, not recomputed).
    stepWithinLimits(dt, tries = 12) {
      const start = Float64Array.from(this.T), t0 = this.time;
      this.step(dt);
      let over = this.diagnostics();
      if (!over.events.length) return { event: null, taken: dt, over: null };
      let lo = 0, hi = dt, good = null, goodBudget = null;
      for (let i = 0; i < tries; i++) {
        const mid = 0.5 * (lo + hi);
        this.T.set(start); this.time = t0; this.step(mid);
        const d = this.diagnostics();
        if (d.events.length) { hi = mid; over = d; }
        else { lo = mid; good = Float64Array.from(this.T); goodBudget = this.lastBudget; }
      }
      this.T.set(good ?? start); this.time = t0 + lo; this.lastBudget = goodBudget;
      return { event: over.events[0], taken: lo, over };
    }

    // Step until no pixel changes by more than tol (C) in one step.
    spinUp(dt, tol, maxSteps) {
      for (let s = 1; s <= maxSteps; s++) if (this.step(dt) < tol) return { steps: s, converged: true };
      return { steps: maxSteps, converged: false };
    }

    diagnostics() {
      const g = this.grid, { nx, ny, n } = g;
      const absorbed = new Float64Array(n), C = new Float64Array(n);
      this.surfaceState(this.T, absorbed, C);
      const absMean = this.meanAbsorbed(absorbed), tstrat = this.stratosphere(absMean);
      const olr = new Float64Array(n), slope = new Float64Array(n), frost = new Float64Array(n);
      this.outgoing(this.T, tstrat, this.co2, olr, slope, frost);
      // The CO2's effect: the same planet at C0 (no stratosphere cooling) gives off this
      // much more heat (W/m2); Etminan's forcing in the table's own terms. Null when that
      // planet's stratosphere is outside the table (outside review 2026-12-20, finding 04:
      // at 1.35 x Sun and 2000 ppm the planet is inside and its C0 twin is not).
      const olr0 = new Float64Array(n), tstrat0 = this.stratosphere(absMean, PARAMS.CO2_REF);
      const known0 = tstrat0 >= OLR_TST[0] && tstrat0 <= OLR_TST[OLR_TST.length - 1];
      if (!this.linearOLR) this.outgoing(this.T, tstrat0, PARAMS.CO2_REF, olr0);
      const zonal = new Float64Array(ny);
      let sumT = 0, sumIn = 0, sumAbs = 0, sumOLR = 0, sumOLR0 = 0, sumIce = 0, sumLoc = 0;
      let minT = Infinity, maxT = -Infinity, minSlope = Infinity, minFrost = Infinity;
      for (let j = 0; j < ny; j++) {
        const a = g.area[j];
        for (let i = 0; i < nx; i++) {
          const k = j * nx + i;
          zonal[j] += this.T[k] / nx;
          sumT += a * this.T[k];
          sumIn += a * this.sun.Q[j];
          sumAbs += a * absorbed[k];
          sumOLR += a * olr[k];
          sumOLR0 += a * olr0[k];
          if (this.localForcing) sumLoc += a * this.localForcing[k];
          sumIce += a * (this.ice ? iceFraction(this.T[k]) : 0);
          minT = Math.min(minT, this.T[k]); maxT = Math.max(maxT, this.T[k]);
          minSlope = Math.min(minSlope, slope[k]); minFrost = Math.min(minFrost, frost[k]);
        }
      }
      // Legendre P2 coefficient of the zonal mean (North et al. 1981): T2 = 5/2 int T P2 dx.
      // Three equator-to-pole measures differ (outside review 2026-12-20, finding 07): this one,
      // -1.5 T2 over the whole sphere; check 3's, -1.5 T2 fitted over 0-90 N only, the one North et
      // al.'s observed 42 C compares with; and the page's card, rows 0-5 minus rows 85-90 degrees.
      let T2 = 0;
      for (let j = 0; j < ny; j++) {
        const x0 = g.sinEdge[j], x1 = g.sinEdge[j + 1];
        T2 += 2.5 * zonal[j] * ((x1 ** 3 - x1) - (x0 ** 3 - x0)) / 2;
      }
      const total = 4 * Math.PI;
      const d = {
        meanT: sumT / total, T2, equatorToPoleP2: -1.5 * T2,
        insolation: sumIn / total, absorbed: sumAbs / total,
        planetaryAlbedo: 1 - sumAbs / sumIn,
        // the forcing, global and local, counts as heat not given off: absorbed - outgoing is
        // the whole balance, as the step's (outside review 2026-12-20, finding 19)
        olr: sumOLR / total, forcing: this.forcing + sumLoc / total,
        outgoing: sumOLR / total - this.forcing - sumLoc / total,
        co2Effect: this.linearOLR ? 0 : known0 ? (sumOLR0 - sumOLR) / total : null,
        iceCover: sumIce / total, zonal,
        tstrat,                              // K
        minT, maxT, minSlope, minFrost,      // C, C, W/m2/C, K
      };
      // Events: the model stops knowing. Per pixel at the table's edges (SCOPE.md
      // §Amendments, sessions 10 and 12); the stratosphere is one value for the planet.
      d.events = [];
      if (!this.linearOLR) {
        const nT = OLR_TS.length, nS = OLR_TST.length;
        if (tstrat > OLR_TST[nS - 1] || minSlope <= 0) d.events.push('runaway');
        if (maxT + KELVIN > OLR_TS[nT - 1]) d.events.push('too-hot');
        if (minFrost < 0) d.events.push('co2-frost');
        if (minT + KELVIN < OLR_TS[0] || tstrat < OLR_TST[0]) d.events.push('too-cold');
      }
      return d;
    }
  }

  return {
    YEAR, KELVIN, PARAMS, SURFACE, ALBEDO_TABLE, NEAR_SURFACE_RH, moistEnergy,
    atmosphereFromFluxes, surfaceAlbedo, iceFraction, iceTemperature, planetaryAlbedo,
    co2Forcing, makeGrid, annualInsolation, Model, OLR_TABLE: TABLE, tableAt,
  };
});
