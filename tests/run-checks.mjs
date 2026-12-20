// Checks for src/physics.js and src/earth.js:  node tests/run-checks.mjs
// The five checks of SCOPE.md (version 1 plan), plus the sunlight geometry, the events at
// the outgoing heat table's edges, the ice brush, the CO2 effect against Etminan, stopping
// at a limit, the symmetry of a uniform ocean planet, the table's interpolation against
// scipy, the table's edges and the challenges. Exit code 1 if any check fails.
import P from '../src/physics.js';
import Earth from '../src/earth.js';
import Challenges from '../src/challenges.js';

const { Model, PARAMS, SURFACE, YEAR } = P;
const results = [];
function report(name, pass, lines) {
  results.push({ name, pass });
  console.log(`\n[${pass ? 'PASS' : 'FAIL'}] ${name}`);
  for (const l of lines) console.log('   ' + l);
}
const f = (x, d = 2) => x.toFixed(d);

// 0. Sunlight geometry: for a circular orbit the annual global mean is S/4 at any tilt.
{
  const g = P.makeGrid(72, 36);
  const lines = [];
  let worst = 0;
  for (const tilt of [0, 23.44, 45, 90]) {
    const { Q } = P.annualInsolation(g, 1361, tilt);
    let s = 0;
    for (let j = 0; j < g.ny; j++) s += g.area[j] * g.nx * Q[j];
    const rel = Math.abs(s / (4 * Math.PI) / (1361 / 4) - 1);
    worst = Math.max(worst, rel);
    lines.push(`tilt ${tilt}: global mean ${f(s / (4 * Math.PI), 4)} W/m2 (S/4 = 340.25), relative error ${rel.toExponential(1)}`);
  }
  report('sunlight geometry: global mean = S/4 for any tilt (limit 1e-5)', worst < 1e-5, lines);
}

// 1. Energy budget closes every step, on a painted planet with all four surfaces,
// from a warm and from a frozen start (so ice forms and melts on the way).
{
  const nx = 72, ny = 36, surface = new Uint8Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++)
    surface[j * nx + i] = (Math.floor(i / 9) + Math.floor(j / 6)) % 4;
  let worst = 0, steps = 0, lin = 0;
  const lines = [];
  for (const start of [25, -40]) {
    const m = new Model({ surface, initialT: start, cloud: 0.5 });
    for (let s = 0; s < 400; s++) {
      m.step(s < 300 ? YEAR / 12 : 5 * YEAR);
      worst = Math.max(worst, Math.abs(m.lastBudget.residual));
      lin = Math.max(lin, Math.abs(m.lastBudget.linearization));
      steps++;
    }
    const d = m.diagnostics();
    lines.push(`start ${start} C: after ${f(m.time / YEAR, 0)} years mean ${f(d.meanT)} C, ice cover ${f(d.iceCover, 3)}, net at top ${m.lastBudget.net.toExponential(1)} W/m2`);
  }
  lines.unshift(`${steps} steps, largest |stored - net| ${worst.toExponential(1)} W/m2; ` +
    `outgoing heat at the new state against the step's straight line: at most ${lin.toExponential(1)} W/m2 (time-step error, zero at equilibrium)`);
  report('energy budget closes every step (limit 1e-9 W/m2)', worst < 1e-9, lines);
}

// 2. Uniform planet against the exact solution (North et al. 1981 eqs. 27-31):
// sunlight (S0/4)(1 + S2 P2(x)), S2 = -0.477, fixed albedo 0.30, no ice. A pattern
// cos^2(lat) cos(2 lon) added as local forcing tests heat spreading along longitude;
// it is a degree-2 spherical harmonic, so its exact response is F / (6D + B).
// Run with North's A + B T (linearOLR) and North's D spreading T (moist: false): the exact
// solution needs both; this checks the solver.
function exactCheck(nx, ny) {
  const g = P.makeGrid(nx, ny), Q0 = PARAMS.S0_EARTH / 4, S2 = -0.477, alb = 0.30, F22 = 20;
  const { A, B, D } = PARAMS;
  const T0 = (Q0 * (1 - alb) - A) / B, T2 = Q0 * (1 - alb) * S2 / (6 * D + B), T22 = F22 / (6 * D + B);
  const p2 = [], y22 = [];
  for (let j = 0; j < ny; j++) {
    const x0 = g.sinEdge[j], x1 = g.sinEdge[j + 1], dx = x1 - x0;
    p2.push(((x1 ** 3 - x1) - (x0 ** 3 - x0)) / 2 / dx);        // cell mean of P2
    y22.push(((x1 - x1 ** 3 / 3) - (x0 - x0 ** 3 / 3)) / dx);   // cell mean of cos^2(lat)
  }
  const cos2 = [];
  for (let i = 0; i < nx; i++) cos2.push((Math.sin(2 * (i + 1) * g.dlon) - Math.sin(2 * i * g.dlon)) / (2 * g.dlon));
  const local = new Float64Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) local[j * nx + i] = F22 * y22[j] * cos2[i];
  const m = new Model({ nx, ny, initialT: 0, ice: false, albedo: alb, localForcing: local, linearOLR: true, moist: false,
    insolation: p2.map(v => Q0 * (1 + S2 * v)) });
  m.spinUp(1e6 * YEAR, 1e-10, 10);
  let err = 0;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++)
    err = Math.max(err, Math.abs(m.T[j * nx + i] - (T0 + T2 * p2[j] + T22 * y22[j] * cos2[i])));
  return { err, T0, T2, T22, mean: m.diagnostics().meanT };
}
{
  const a = exactCheck(72, 36), b = exactCheck(144, 72);
  // The grid is second order, so halving the cell should cut the error to about 1/4.
  const ratio = b.err / a.err;
  report('uniform planet matches the exact solution (5 deg error < 1% of |T2|, error falls as second order)',
    a.err < 0.01 * Math.abs(a.T2) && ratio > 0.2 && ratio < 0.3, [
      `exact: T0 = ${f(a.T0, 3)} C, T2 = ${f(a.T2, 3)} C, longitude pattern ${f(a.T22, 3)} C; model mean ${f(a.mean, 3)} C`,
      `largest error, 5 deg cells: ${a.err.toExponential(2)} C; 2.5 deg cells: ${b.err.toExponential(2)} C (ratio ${f(ratio, 3)}, second order gives 0.25)`,
    ]);
}

// 3. The Earth preset (src/earth.js) with Earth's sun, tilt and clouds, CO2 at C0, ice
// sheets started frozen as on the page. North et al. 1981 Table I is the observed northern
// hemisphere, so the northern half is compared: mean T0 = 14.9 C and equator minus pole
// 42 C (= -1.5 T2, with T0 and T2 the Legendre terms fitted over 0-90 N as North does).
function oceanPlanet(opts) {
  const m = new Model(Object.assign({ initialT: 15 }, opts));
  const r = m.spinUp(YEAR, 1e-6, 5000);
  return { m, r, d: m.diagnostics() };
}
function earthPlanet(opts) {
  const e = Earth.earthPreset(SURFACE);
  const initialT = Array.from(e.iceSheet, s => s ? P.iceTemperature(0.99) : PARAMS.T_EARTH_OBSERVED);
  const m = new Model(Object.assign({ surface: e.surface, initialT }, opts));
  const r = m.spinUp(YEAR, 1e-6, 5000);
  return { m, r, d: m.diagnostics(), e };
}
function northernHalf(m, zonal) {
  const g = m.grid;
  let T0 = 0, T2 = 0;
  for (let j = g.ny / 2; j < g.ny; j++) {
    const x0 = g.sinEdge[j], x1 = g.sinEdge[j + 1];
    T0 += zonal[j] * (x1 - x0);
    T2 += 5 * zonal[j] * ((x1 ** 3 - x1) - (x0 ** 3 - x0)) / 2;
  }
  return { T0, T2 };
}
{
  const { m, r, d, e } = earthPlanet({});
  const nh = northernHalf(m, d.zonal);
  let sheets = 0, frozen = 0;
  e.iceSheet.forEach((s, k) => { if (s) { sheets++; if (P.iceFraction(m.T[k]) > 0.5) frozen++; } });
  const okMean = Math.abs(nh.T0 - PARAMS.T_EARTH_OBSERVED) <= 5, okGrad = Math.abs(-1.5 * nh.T2 - 42) <= 10;
  report('Earth preset is believable (north: mean 14.9 +/- 5 C, equator to pole 42 +/- 10 C)',
    okMean && okGrad && r.converged && d.events.length === 0, [
      `${r.steps} one-year steps to equilibrium; events [${d.events}]`,
      `north: mean ${f(nh.T0)} C ${okMean ? 'ok' : 'OUT'}; equator to pole ${f(-1.5 * nh.T2, 1)} C ${okGrad ? 'ok' : 'OUT'}`,
      `whole planet: mean ${f(d.meanT)} C, equator to pole ${f(d.equatorToPole, 1)} C, planetary albedo ${f(d.planetaryAlbedo, 3)} (1964-1971: 0.304, Ellis and Vonder Haar 1976), ice cover ${f(d.iceCover, 3)}`,
      `absorbed ${f(d.absorbed)} W/m2, outgoing ${f(d.outgoing)} W/m2, stratosphere ${f(d.tstrat)} K`,
      `ice-sheet pixels still frozen: ${frozen} of ${sheets}; poles ${f(d.zonal[0], 1)} C (south), ${f(d.zonal[m.grid.ny - 1], 1)} C (north)`,
      `zonal mean, equator to north pole: ${Array.from(d.zonal.slice(m.grid.ny / 2)).map(v => f(v, 1)).join(' ')}`,
    ]);
}

// 4. Snowball hysteresis: dim the sun from a warm planet until it freezes over, then
// brighten it from the snowball until it thaws. Two climates for the same sun = hysteresis.
// As in SCOPE.md: a snowball must not thaw when today's sun is put back.
{
  const lines = [], frozen = d => d.iceCover > 0.9, thawed = d => d.iceCover < 0.5;
  let m = new Model({ initialT: 15 }), k = 1.0, freezeAt = null, thawAt = null;
  const trace = [];
  for (; k > 0.5; k = +(k - 0.02).toFixed(2)) {
    m.setSun(k * PARAMS.S0_EARTH, PARAMS.OBLIQUITY_EARTH);
    m.spinUp(YEAR, 1e-5, 5000);
    const d = m.diagnostics();
    trace.push(`${f(k)}:${f(d.iceCover, 2)}`);
    if (frozen(d)) { freezeAt = k; break; }
  }
  lines.push('dimming, sun : ice cover   ' + trace.join('  '));
  trace.length = 0;
  if (freezeAt !== null) {
    for (k = +(freezeAt + 0.02).toFixed(2); k < 2; k = +(k + 0.02).toFixed(2)) {
      m.setSun(k * PARAMS.S0_EARTH, PARAMS.OBLIQUITY_EARTH);
      m.spinUp(YEAR, 1e-5, 5000);
      const d = m.diagnostics();
      trace.push(`${f(k)}:${f(d.iceCover, 2)}${d.events.length ? '(' + d.events.join(',') + ')' : ''}`);
      if (thawed(d)) { thawAt = k; break; }
    }
    lines.push('brightening, sun : ice cover   ' + trace.join('  '));
  }
  const cold = new Model({ initialT: -40 });
  cold.spinUp(YEAR, 1e-5, 5000);
  const dc = cold.diagnostics();
  lines.push(`freezes over at ${freezeAt ?? 'never (down to 0.5)'} x today's sun, thaws at ${thawAt ?? 'never (up to 2)'} x`);
  lines.push(`today's sun from a -40 C start: mean ${f(dc.meanT)} C, ice cover ${f(dc.iceCover, 3)}`);
  report('snowball hysteresis appears (freezes below today\'s sun, thaws only above it)',
    freezeAt !== null && thawAt !== null && freezeAt < 1 && thawAt > 1 && frozen(dc), lines);
}

// 5. Half the time step gives the same final state (and so does a 50-year step).
{
  const runs = [YEAR, YEAR / 2, 50 * YEAR].map(dt => {
    const m = new Model({ initialT: 15 });
    const r = m.spinUp(dt, 1e-9, 20000);
    return { dt, m, r };
  });
  let diff = 0;
  for (const { m } of runs.slice(1)) for (let k = 0; k < m.T.length; k++) diff = Math.max(diff, Math.abs(m.T[k] - runs[0].m.T[k]));
  report('half the time step gives the same final state (limit 1e-6 C)', diff < 1e-6 && runs.every(x => x.r.converged), [
    runs.map(x => `dt ${f(x.dt / YEAR, 1)} yr: ${x.r.steps} steps`).join('; '),
    `largest difference from the 1-year run: ${diff.toExponential(1)} C`,
  ]);
}

// 6. Events at the outgoing heat table's edges (SCOPE.md §Amendments, sessions 10 and 12),
// played as on the page (each step stops at a limit): none for Earth's sun; a pixel past
// 318 K without clouds at 2000 ppm (without clouds at C0 the moist transport keeps every
// pixel below it, 2026-12-20); a stratosphere above 230 K at once under 1.4 x Sun without clouds;
// under the page's dimmest star (0.5 x Sun at 1.6 AU) a pixel below 150 K, CO2 frost at
// 2000 ppm, and at 1290 ppm the CO2-cooled stratosphere below the table's 125 K.
function playUntilEvent(opts, years = 300) {
  const m = new Model(Object.assign({ initialT: 15 }, opts));
  for (let y = 1; y <= years; y++) {
    const r = m.stepWithinLimits(YEAR);
    if (r.event) return { event: r.event, y, d: m.diagnostics() };
  }
  return { event: null, y: years, d: m.diagnostics() };
}
{
  const S0 = PARAMS.S0_EARTH, dim = S0 * 0.5 / 1.6 ** 2;
  const e = oceanPlanet({}).d;
  const bright = new Model({ initialT: 15, solarConstant: 1.4 * S0, cloud: 0 }).diagnostics();
  const cases = [
    ['no clouds, 2000 ppm', { cloud: 0, co2: 2000 }, 'too-hot', d => d.maxT + P.KELVIN <= 318],
    ['dimmest star', { solarConstant: dim }, 'too-cold', d => d.minT + P.KELVIN >= 150],
    ['dimmest star, 2000 ppm', { solarConstant: dim, co2: 2000 }, 'co2-frost', d => d.minFrost >= 0],
    ['dimmest star, 1290 ppm', { solarConstant: dim, co2: 1290 }, 'too-cold', d => d.tstrat >= 125 && d.minFrost >= 0],
  ];
  let ok = e.events.length === 0 && bright.events.includes('runaway') && bright.tstrat > 230;
  const lines = [`Earth's clouds and sun: absorbed ${f(e.absorbed, 1)} W/m2, mean ${f(e.meanT)} C, stratosphere ${f(e.tstrat, 1)} K, events [${e.events}]`,
    `1.4 x Sun, no clouds, at the start: absorbed ${f(bright.absorbed, 1)} W/m2, stratosphere ${f(bright.tstrat, 1)} K, events [${bright.events}]`];
  for (const [name, opts, want, valid] of cases) {
    const r = playUntilEvent(opts);
    ok &&= r.event === want && valid(r.d) && r.d.events.length === 0;
    lines.push(`${name}: stopped by ${r.event} after ${r.y} years, in a valid state (events [${r.d.events}]): mean ${f(r.d.meanT, 1)} C, ` +
      `pixels ${f(r.d.minT, 1)} to ${f(r.d.maxT, 1)} C, stratosphere ${f(r.d.tstrat, 1)} K, frost margin ${f(r.d.minFrost, 1)} K`);
  }
  report('events at the table\'s edges stop the run in a valid state', ok, lines);
}

// 7. The ice brush temperature: 99% ice on Spiegel's ramp, and the ramp inverts exactly.
{
  const T = P.iceTemperature(0.99);
  report('ice brush temperature inverts the ice ramp', Math.abs(P.iceFraction(T) - 0.99) < 1e-12, [
    `99% ice at ${f(T, 2)} C`,
  ]);
}

// 8. The CO2's effect. Etminan et al. 2016's formula (kept as the reference) against the
// paper's own 2015 example (399 ppm against 278 ppm, N2O 328 and 270 ppb, so 299 ppb in the
// bracket: 1.95 W/m2). The table's effect, with the stratosphere cooling 2.70 K per doubling,
// over North et al. 1981's observed profile (T0 + T2 P2, mirrored) on the Earth preset,
// must match the formula within its own accuracy against line by line, 0.15 W/m2
// (Etminan Table 1). CO2 outside 180-2000 ppm is refused.
{
  const F = P.co2Forcing, p = PARAMS;
  const ex = F(399, 278, 0.5 * (328 + 270));
  let refused = 0;
  for (const c of [179, 2001, NaN]) try { new Model({ initialT: 15, co2: c }); } catch (e) { refused++; }
  const e = Earth.earthPreset(SURFACE), g = P.makeGrid(72, 36);
  const north = Array.from({ length: g.n }, (_, k) => {
    const x = Math.sin(g.lat[Math.floor(k / g.nx)]);
    return p.T_EARTH_OBSERVED - 28.0 * (3 * x * x - 1) / 2;
  });
  let worst = 0;
  const rows = [180, 645, 1290, 2000].map(c => {
    const d = new Model({ surface: e.surface, initialT: north, co2: c }).diagnostics();
    worst = Math.max(worst, Math.abs(d.co2Effect - F(c)));
    return `${c} ppm: ${f(d.co2Effect)} (Etminan ${f(F(c))}, stratosphere ${f(d.tstrat, 1)} K)`;
  });
  const ref = oceanPlanet({}).d, today = oceanPlanet({ co2: p.CO2_TODAY }).d, dbl = oceanPlanet({ co2: 2 * p.CO2_REF }).d;
  report('CO2: the table with the stratosphere cooling matches Etminan within 0.15 W/m2', Math.abs(ex - 1.95) <= 0.01 && worst <= 0.15 && refused === 3, [
    `Etminan's 2015 example ${f(ex, 3)} W/m2 (paper 1.95); refused ${refused} of 3 outside 180-2000 ppm`,
    `effect over the observed profile, W/m2: ${rows.join('; ')}; largest difference ${f(worst, 3)}`,
    `ocean planet mean: ${f(ref.meanT)} C at C0, ${f(today.meanT)} C at today's ${p.CO2_TODAY} ppm, ${f(dbl.meanT)} C at twice C0 (effect ${f(dbl.co2Effect)} W/m2)`,
  ]);
}

// 9. A thaw that crosses a limit within one step is not thrown away (the user's case,
// 2026-10-22): frozen under a dim star (0.75), then brighter, closer and fewer clouds at
// once. The run must stop at the limit in a valid state, and with today's settings put
// back the planet must thaw, not stay a snowball.
{
  const play = (m, years) => {
    for (let s = 0; s < years; s++) { const r = m.stepWithinLimits(YEAR); if (r.event) return r; }
    return null;
  };
  const lines = [];
  let ok = true;
  for (const [lum, dist, cloud] of [[1.3, 0.9, 0.5], [1.2, 1.0, 1.0]]) {   // 1.1 reached no limit once the transport moved moist energy (2026-12-20)
    const m = new Model({ initialT: 15 });
    m.setSun(0.75 * PARAMS.S0_EARTH, PARAMS.OBLIQUITY_EARTH);
    play(m, 300);
    const frozenIce = m.diagnostics().iceCover;
    m.setSun(PARAMS.S0_EARTH * lum / dist ** 2, PARAMS.OBLIQUITY_EARTH); m.cloud = cloud;
    const r = play(m, 300), d = m.diagnostics();
    m.setSun(PARAMS.S0_EARTH, PARAMS.OBLIQUITY_EARTH); m.cloud = 1;
    const back = play(m, 300), e = m.diagnostics();
    ok &&= frozenIce > 0.9 && r !== null && d.events.length === 0 && back === null && e.iceCover < 0.5;
    lines.push(`sun ${lum}/${dist}², clouds ${100 * cloud}%: stopped by ${r ? r.event : 'nothing'} at ice ${f(d.iceCover, 2)}, mean ${f(d.meanT, 1)} C, events [${d.events}]; today's settings back: ice ${f(e.iceCover, 2)}, mean ${f(e.meanT, 1)} C`);
  }
  report('a thaw past a limit stops at the limit and can be undone (not thrown away)', ok, lines);
}

// 10. A uniform ocean planet is symmetric: the same along every latitude circle and the
// same north and south (it was part of check 3 while check 3 ran on an ocean planet).
{
  const { m, r, d } = oceanPlanet({});
  const { nx, ny } = m.grid;
  let asym = 0;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    asym = Math.max(asym, Math.abs(m.T[j * nx + i] - m.T[j * nx]));                    // along longitude
    asym = Math.max(asym, Math.abs(m.T[j * nx + i] - m.T[(ny - 1 - j) * nx + i]));     // north-south
  }
  report('uniform ocean planet is symmetric (limit 1e-9 C)', asym < 1e-9 && r.converged, [
    `${r.steps} one-year steps to equilibrium; symmetry error ${asym.toExponential(1)} C`,
    `mean ${f(d.meanT)} C, equator to pole ${f(d.equatorToPole, 1)} C, planetary albedo ${f(d.planetaryAlbedo, 3)}, ice cover ${f(d.iceCover, 3)}`,
  ]);
}

// 11. The page's interpolation of the table equals scipy's at the checkpoints that
// tools/olr_pyrads/export_table.py wrote into src/olr_table.js (same spline type and order).
{
  let worst = 0;
  for (const ch of P.OLR_TABLE.checks) {
    const v = P.tableAt(ch.Ts, ch.co2, ch.Tstrat);
    worst = Math.max(worst, ...v.map((x, i) => Math.abs(x - ch.values[i])));
  }
  report('the table\'s interpolation matches scipy (limit 1e-8)', worst < 1e-8, [
    `${P.OLR_TABLE.checks.length} points, 5 values each (clear, its slope, trap, its slope, frost margin); largest difference ${worst.toExponential(1)}`,
  ]);
}

// 12. The table's edges over its whole range (surface 150-318 K by 1 K, CO2 at the nodes
// and between them in ln CO2, Tstrat 125-230 K by 2.5 K): below 318 K the clear sky never
// gives off more than 2 sigma 230^4 = 317.4 W/m2, the heat a stratosphere at the 230 K top
// needs (SCOPE.md §Amendments, session 10), so a planet past it must heat past 318 K; and
// the outgoing heat rises with the surface temperature, clear and with Earth's clouds (a
// slope of zero or less would be the runaway event).
{
  const p = PARAMS, ts = Array.from({ length: 169 }, (_, i) => 150 + i);
  const lnc = P.OLR_TABLE.co2.map(Math.log), co2s = [];
  for (let i = 0; i < lnc.length; i++) { co2s.push(Math.exp(lnc[i])); if (i < lnc.length - 1) co2s.push(Math.exp((lnc[i] + lnc[i + 1]) / 2)); }
  co2s[co2s.length - 1] = 2000;
  let maxClear = { v: -Infinity }, minClearSlope = { v: Infinity }, minAllSlope = { v: Infinity };
  for (const c of co2s) for (let s = 125; s <= 230; s += 2.5) {
    P.tableAt(ts, c, s).forEach(([cl, dcl, , dtr], i) => {
      const at = `Ts ${ts[i]} K, ${f(c, 1)} ppm, Tstrat ${s} K`;
      if (cl > maxClear.v) maxClear = { v: cl, at };
      if (dcl < minClearSlope.v) minClearSlope = { v: dcl, at };
      if (dcl - p.COVER * dtr < minAllSlope.v) minAllSlope = { v: dcl - p.COVER * dtr, at };
    });
  }
  const limit = 2 * p.SIGMA * 230 ** 4;
  report('the table\'s edges: clear sky below 317.4 W/m2, outgoing heat rising with temperature', maxClear.v < limit && minClearSlope.v > 0 && minAllSlope.v > 0, [
    `${co2s.length} CO2 values x 43 Tstrat values x 169 surface temperatures`,
    `largest clear-sky OLR ${f(maxClear.v)} W/m2 at ${maxClear.at} (limit ${f(limit)})`,
    `smallest slope: clear ${f(minClearSlope.v, 3)} W/m2/K at ${minClearSlope.at}; with Earth's clouds ${f(minAllSlope.v, 3)} at ${minAllSlope.at}`,
  ]);
}

// 13. The challenges, played through the code the page uses (src/challenges.js) in steps of a
// year: doing nothing never wins; a real solution wins, with the score the planet lived
// through; the shortcuts a player would try do not pay; a planet lingering just past a tipping
// point is not called settled; and each answer the page's search gives (long steps) holds
// in one-year steps on both sides of the edge.
{
  const C = Challenges, lines = [];
  let pass = true;
  const need = (ok, text) => { if (!ok) pass = false; lines.push(`${ok ? 'ok  ' : 'FAIL'} ${text}`); };
  const byId = id => C.LIST.find(c => c.id === id);
  const begin = id => { const ch = byId(id), m = C.startModel(ch); return { ch, m, run: new C.Run(ch, m), res: null }; };
  const sun = (g, s) => g.m.setSun(s * PARAMS.S0_EARTH, g.m.obliquity);
  const tilt = (g, t) => g.m.setSun(g.m.solarConstant, t);
  const ice = g => g.m.diagnostics().iceCover;
  // Years as the page's Start runs them; until (optional) ends early. A limit stops the run.
  function advance(g, years, until) {
    for (let y = 0; y < years; y++) {
      const r = g.m.stepWithinLimits(YEAR), res = g.run.observe(g.m, g.m.diagnostics());
      if (res && res.improved) g.res = res;
      if (r.event || (until && until(g))) return r.event;
    }
    return null;
  }
  const won = g => g.res !== null;
  const yearly = (id, set, stop) => {     // from the challenge's start, one input changed, to its end
    const g = begin(id);
    set(g);
    for (let y = 0; y < 3000; y++) {
      g.m.step(YEAR);
      const d = g.m.diagnostics();
      if (stop(d) || (y > 20 && Math.abs(d.absorbed - d.outgoing) < 3e-4)) break;
    }
    return ice(g);
  };
  const frozen = d => d.iceCover >= C.FROZEN;

  // Zamroź Ziemię
  {
    const g = begin('freeze-earth');
    advance(g, 40);
    need(!won(g), `freeze-earth: 40 years of doing nothing do not win (ice ${f(100 * ice(g), 1)}%)`);
    sun(g, 0.95); advance(g, 150);
    need(!won(g) && ice(g) < 0.5, `freeze-earth: star 0.95 for 150 years does not win (ice ${f(100 * ice(g), 1)}%)`);
    sun(g, 0.91); advance(g, 300, won);
    need(won(g) && Math.abs(g.res.score - 91) < 1e-9, `freeze-earth: star 0.91 wins with 91% (${won(g) ? f(g.res.score) : 'no win'}, year ${f(g.m.time / YEAR, 0)})`);
    const h = begin('freeze-earth');
    sun(h, 0.6); sun(h, 0.95); advance(h, 3);
    need(h.run.sunMin === 95, `freeze-earth: moving the slider while time stands still costs nothing (${h.run.sunMin})`);
    sun(h, 0.8); advance(h, 3); sun(h, 1); advance(h, 3);
    need(Math.abs(h.run.sunMin - 80) < 1e-9, `freeze-earth: a dip that time ran through counts after the slider goes back (${f(h.run.sunMin)})`);
    const a = C.answerNow(byId('freeze-earth'));
    const below = yearly('freeze-earth', x => sun(x, a - 0.001), frozen), above = yearly('freeze-earth', x => sun(x, a + 0.001), frozen);
    need(below >= C.FROZEN && above < 0.9, `freeze-earth: answer ${f(a, 4)}; yearly, 0.1 points below: ice ${f(100 * below, 1)}%, above: ${f(100 * above, 1)}%`);
  }
  // Odmroź śnieżkę
  {
    const earth = C.startModel(byId('freeze-earth')).diagnostics();
    const g = begin('thaw');
    advance(g, 40);
    need(!won(g) && ice(g) > 0.99, `thaw: 40 years of doing nothing do not win (ice ${f(100 * ice(g), 1)}%)`);
    sun(g, 1.15);
    const ev = advance(g, 200, x => ice(x) < 0.2);
    need(!won(g) && ice(g) < 0.2, `thaw: star 1.15 melts it but does not win yet (ice ${f(100 * ice(g), 1)}%, year ${f(g.m.time / YEAR, 0)}, event ${ev})`);
    // what the live line tells the player to do next (the user's case, 2026-11-15: a thawed
    // planet a few notches off today's star settled and the page said nothing)
    const next = (x, paused = false) => x.ch.next(x.run, x.m, x.m.diagnostics(), paused) ?? '';
    need(next(g, true).includes('wróć do dzisiejszego światła') && next(g, true).includes('Start'), `thaw: stopped and thawed, the player is told to go back: "${next(g, true)}"`);
    sun(g, 1.03); advance(g, 300, won);
    need(!won(g) && g.run.calm(g.m), `thaw: a warm, settled planet at a brighter star does not count (ice ${f(100 * ice(g), 1)}%, ${f(g.m.diagnostics().meanT, 1)} C)`);
    sun(g, 1.006); advance(g, 300, won);
    need(!won(g) && g.run.isSettled(g.m) && next(g).includes('wróć do dzisiejszego światła'),
      `thaw: settled at 1.006 x Sun is no win, and the player is told why (ice ${f(100 * ice(g), 1)}%): "${next(g)}"`);
    sun(g, g.ch.back.value);
    need(next(g, true).includes('znów dzisiejsze') && next(g, true).includes('Start'), `thaw: back at today's star, told to wait: "${next(g, true)}"`);
    advance(g, 600, won);
    const d = g.m.diagnostics();
    need(won(g) && Math.abs(g.res.score - 115) < 1e-9 && Math.abs(d.meanT - earth.meanT) < 0.05 && next(g) === '',
      `thaw: back at today's star it wins with 115%, ${f(d.meanT)} C against Earth's ${f(earth.meanT)} C (${won(g) ? f(g.res.score) : 'no win'})`);
    const e = begin('thaw');
    need(next(e, true) === '', 'thaw: nothing to say before the player has done anything');
    sun(e, 1.11); advance(e, 200, x => ice(x) < 0.95);   // below about 85% it thaws at today's star (moist transport)
    const left = ice(e);
    sun(e, 1); advance(e, 600, x => ice(x) >= C.FROZEN);
    need(!won(e) && ice(e) >= C.FROZEN && next(e).includes('Zamarzła z powrotem'),
      `thaw: going back with ${f(100 * left, 0)}% ice left refreezes, and the player is told: "${next(e)}"`);
    const a = C.answerNow(byId('thaw'));
    const below = yearly('thaw', x => sun(x, a - 0.002), d2 => d2.iceCover < 0.5), above = yearly('thaw', x => sun(x, a + 0.002), d2 => d2.iceCover < 0.5);
    need(below > 0.5 && above < 0.5, `thaw: answer ${f(a, 4)}; yearly, 0.2 points below: ice ${f(100 * below, 1)}%, above: ${f(100 * above, 1)}%`);
  }
  // Ratuj ocean
  {
    const g = begin('save-ocean');
    advance(g, 100, x => x.run.lost);
    need(!won(g) && g.run.lost, `save-ocean: doing nothing loses (frozen in year ${f(g.m.time / YEAR, 0)})`);
    g.m.setCO2(PARAMS.CO2_MAX); advance(g, 200);
    need(!won(g) && g.run.lost, `save-ocean: the page's "too late" holds: 2000 ppm on the frozen planet, 200 years: ice ${f(100 * ice(g), 1)}%`);
    const h = begin('save-ocean');
    advance(h, 15);
    h.m.setCO2(PARAMS.CO2_MAX); advance(h, 300, won);
    need(won(h) && h.res.score === PARAMS.CO2_MAX, `save-ocean: 2000 ppm at year 15 rescues it (ice ${f(100 * ice(h), 1)}%)`);
    h.res = null; h.m.setCO2(1200); advance(h, 300, won);
    need(won(h) && h.res.score === 1200 && h.run.best === 1200, `save-ocean: going down to 1200 ppm improves the score (${h.run.best})`);
    const a = C.answerNow(byId('save-ocean'));
    const below = yearly('save-ocean', x => x.m.setCO2(a * 0.993), frozen), above = yearly('save-ocean', x => x.m.setCO2(a * 1.007), frozen);
    need(below >= C.FROZEN && above < 0.9, `save-ocean: answer ${f(a, 1)} ppm; yearly, 0.7% below: ice ${f(100 * below, 1)}%, above: ${f(100 * above, 1)}%`);
    // Close to the edge a planet looks calm for centuries and then freezes (tools/false_calm.mjs):
    // calm is not enough for a win. Just above the edge, the settled state is the planet's last.
    const edge = begin('save-ocean');
    let sawCalm = false;
    edge.m.setCO2(490.4);   // 0.3 ppm or less under the edge (D_MOIST 0.3298; it was 442 with 0.3091)
    advance(edge, 4500, x => { sawCalm = sawCalm || x.run.calm(x.m); return x.run.lost; });
    need(sawCalm && !won(edge) && edge.run.lost, `save-ocean: 490.4 ppm looks calm (${sawCalm}), freezes in year ${f(edge.m.time / YEAR, 0)}, and is never called a win`);
    const hold = begin('save-ocean');
    hold.m.setCO2(491);
    advance(hold, 1500, won);
    const iceAtWin = ice(hold), yearAtWin = hold.m.time / YEAR;
    C.settle(hold.m);
    need(won(hold) && Math.abs(ice(hold) - iceAtWin) < 0.005, `save-ocean: 491 ppm wins in year ${f(yearAtWin, 0)} at ${f(100 * iceAtWin, 1)}% ice, and it stays (${f(100 * ice(hold), 1)}%)`);
  }
  // Zamroź pustynią
  {
    const paint = (g, ok, columns) => {
      for (let j = 0; j < 36; j++) for (let i = 0; i < columns; i++) if (ok(Math.abs(g.m.grid.lat[j]) * 180 / Math.PI)) g.m.surface[j * 72 + i] = SURFACE.DESERT;
      g.run.touched();
    };
    const g = begin('desert'), ice0 = ice(g);
    advance(g, 40);
    need(!won(g), `desert: 40 years of doing nothing do not win (ice ${f(100 * ice(g), 1)}%)`);
    paint(g, lat => lat > 60, 72); advance(g, 100, won);
    need(!won(g) && Math.abs(ice(g) - ice0) < 0.01, `desert: all of the land beyond 60 degrees does nothing (${f(C.desertShare(g.m), 1)}% desert, ice ${f(100 * ice(g), 1)}%)`);
    const h = begin('desert');
    paint(h, lat => lat < 10, 72); advance(h, 300, won);
    need(!won(h), `desert: a thin band around the equator does not freeze it (${f(C.desertShare(h.m), 1)}% desert, ice ${f(100 * ice(h), 1)}%)`);
    const p = begin('desert');
    paint(p, lat => lat < 20, 48);
    const share = C.desertShare(p.m);
    advance(p, 400, won);
    need(won(p) && Math.abs(p.res.score - share) < 1e-9, `desert: a smaller patch across the equator wins with its own area (${f(share, 1)}%, year ${f(p.m.time / YEAR, 0)})`);
  }
  // Pas lodu
  {
    const g = begin('belt');
    advance(g, 60);
    need(!won(g), `belt: caps at Earth's tilt do not count (ice ${f(100 * ice(g), 1)}%)`);
    g.m.setSun(0.915 * PARAMS.S0_EARTH, 70); advance(g, 500, won);
    need(won(g) && g.res.score > 3 && g.res.score < 10, `belt: star 0.915, tilt 70 wins (${won(g) ? f(g.res.score) : 'no win'}% ice, equator ${f(100 * C.iceBetween(g.m, 0, 5), 0)}%, poles ${f(100 * C.iceBetween(g.m, 80, 90), 0)}%)`);
    const { Q } = g.m.sun;
    need(Q[35] > Q[18], `belt: the page's reason holds: at tilt 70 the pole gets more sunlight over a year than the equator (${f(Q[35], 0)} against ${f(Q[18], 0)} W/m2)`);
    const thin = begin('belt');
    thin.m.setSun(0.94 * PARAMS.S0_EARTH, 60); advance(thin, 300, won);
    need(!won(thin) && thin.run.calm(thin.m) && C.iceBetween(thin.m, 0, 5) > C.iceBetween(thin.m, 80, 90), `belt: a trace of ice at the equator is not a belt (equator ${f(100 * C.iceBetween(thin.m, 0, 5), 1)}%, poles ${f(100 * C.iceBetween(thin.m, 80, 90), 1)}%)`);
    const h = begin('belt');
    h.m.setSun(0.8 * PARAMS.S0_EARTH, 70); advance(h, 100, x => x.run.lost);
    need(!won(h) && h.run.lost, 'belt: a planet frozen over is not a belt');
  }
  // Załam pas lodu
  {
    const g = begin('collapse');
    advance(g, 40);
    need(!won(g) && ice(g) < 0.05, `collapse: at tilt 60 nothing happens (ice ${f(100 * ice(g), 1)}%)`);
    tilt(g, 80); advance(g, 500, won);
    need(won(g) && g.res.score === 80, `collapse: tilt 80 wins with 80 (year ${f(g.m.time / YEAR, 0)})`);
    const h = begin('collapse');
    tilt(h, 85); advance(h, 400, x => ice(x) > 0.6); tilt(h, 65); advance(h, 300, won);
    need(won(h) && h.res.score === 85, `collapse: going back to 65 once the ice has run away keeps 85 as the score (${won(h) ? h.res.score : 'no win'})`);
    const a = C.answerNow(byId('collapse'));
    const below = yearly('collapse', x => tilt(x, a - 0.15), frozen), above = yearly('collapse', x => tilt(x, a + 0.15), frozen);
    need(below < 0.5 && above >= C.FROZEN, `collapse: answer ${f(a, 2)} degrees; yearly, 0.15 below: ice ${f(100 * below, 1)}%, above: ${f(100 * above, 1)}%`);
  }
  // Page text: plain, no em or en dash (CLAUDE.md, Rules 2)
  const texts = C.LIST.flatMap(c => [c.title, c.goal, c.hint, c.lostText ?? '']);
  need(!texts.some(t => /[–—]/.test(t)), 'no em or en dash in the challenge texts');
  report('the challenges: the model checks them, the shortcuts do not pay, the answers hold', pass, lines);
}

const failed = results.filter(r => !r.pass).length;
console.log(`\n${results.length - failed} of ${results.length} checks pass.`);
process.exit(failed ? 1 : 0);
