# SOURCES

> This file is copied from the author's working repository. Its references to `DIARY.md`, `SCOPE.md`,
> `TODO.md`, `LEARNINGS.md`, `CLAUDE.md`, `learnings/`, `tools/` and `literature/` point to files there, which are
> not public; downloaded papers and data are kept as local copies and are not redistributed here.


Every number the model uses or the page shows is listed here with its source. **A number
that is not in this file must not appear in the code or on the page.** If no source can
be found for a needed number, it goes under "Missing".

Bibliographic entries and reading notes live in `literature/references.bib` and
`literature/notes/<key>.md` (since 2026-10-21, academic-lit). This file stays the table
from each number to its source; the key in square brackets after a source is its bib
key.

## Datasets

| dataset | version / release | what we use | URL / DOI | licence | licence checked (date) | file in repo |
|---|---|---|---|---|---|---|
| IPCC AR6 WGI Annex III extended data, Table A3.1 historical abundances [`ipcc2021annex3`] | Zenodo 5705390, v1.0 (table version v9, 18 Jan 2021) | N2O_REF = 294.9 ppb, the 1964-1971 N2O for Etminan's c1 term | https://zenodo.org/record/5705390 | CC-BY 4.0 (Zenodo record) | 2026-10-22 | no (kept outside the repo; only the derived number is used) |
| CERES 10-minute IGBP surface type map [`ceres_igbp_map`] | IGBPa_1198.map, sha256 556dea9b... (from the user's thesis code, Fu-Liou) | the Earth preset: majority type per 5-degree pixel (`tools/earth_preset_from_igbp.py`, session 5 section below) | NCAR Climate Data Guide page and NCL page (bib note) | "Usage Restrictions: None" (NCAR Climate Data Guide); NASA Langley CERES | 2026-10-22 | `src/earth.js` only (the 72 × 36 derived map); the source file stays outside |
| NOAA GML Mauna Loa monthly mean CO2 [`noaa_mlo_co2`] (1958-1974 values by C. D. Keeling, SIO) | file created 2026-10-09 | C0 = 322.47 ppm, from the 29 months of 1964-1971 in ellis1976 (session 4 section below) | https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_mm_mlo.txt | "made freely available to the public and the scientific community"; credit asked (file header; data page names Dr. Xin Lan, NOAA/GML, and Dr. Ralph Keeling, SIO) | 2026-10-22 | no (kept outside the repo; only the derived number is used) |

## Model parameters and physical constants

| quantity | value | unit | source (citation, table or page) | notes |
|---|---|---|---|---|

## Planetary values used in the docs (not in any model yet)

Source for all rows: NASA NSSDCA Venus Fact Sheet [`williams2024a`],
https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html (read 2026-10-18).
Used in `learnings/venus-beyond-energy-balance-model.md`.

| quantity | Venus | Earth |
|---|---|---|
| Bond albedo | 0.77 | 0.294 |
| solar irradiance (W/m²) | 2601.3 | 1361.0 |
| black-body temperature (K) | 226.6 | 254.0 |
| mean surface temperature (K) | 737 | not listed there |
| surface pressure (bar) | 92 | not listed there |
| atmosphere near the surface, by volume | 96.5% CO2, 3.5% N2 | not listed there |

## Existing code (references to test against or port, not dependencies)

Found by web search on 2026-10-18. None is in JavaScript. GREB and climlab were read on
2026-10-21 (downloaded to a scratch folder for reading only, not kept in the repo).

| code | language | what it is | possible use here | licence | URL |
|---|---|---|---|---|---|
| GREB (Globally Resolved Energy Balance model) | Fortran, 771 lines | gridded energy balance model for teaching; code and input files public | **not a port candidate** (verified 2026-10-21): flux-corrected towards observed Earth, see `learnings/greb-is-tied-to-observed-earth.md`. Source of ideas only, cite the paper | **none stated** on the code page (checked 2026-10-21): do not copy code | https://users.monash.edu.au/~dietmard/content/GREB/code.html (file `code_files/greb.model.f90`) |
| climlab (Rose) | Python | latitude-only diffusive energy balance models (Budyko–Sellers), ice feedback; heat spreads along latitude only, with a fully implicit step | test the ice line and the snowball against it; its implicit solver is the model for ours | **MIT**, "Copyright (c) 2017 Brian E. J. Rose" (LICENSE file, checked 2026-10-21) | https://github.com/climlab/climlab |
| ExoPlaSim | Python on top of the PlaSim Fortran climate model | real climate model for other planets: other stars, other surface pressures, tidally locked planets | see what real physics does on odd planets; check the toy against it | not checked | https://arxiv.org/abs/2107.07685, GitHub `alphaparrot/ExoPlaSim` |
| d3-geo, three.js | JavaScript | drawing a map or globe | candidates for the visuals | not checked | not looked up yet |
| PyRADS (Koll) | Python (MT_CKD in Fortran) | line-by-line longwave code for planetary atmospheres, HITRAN 2016 lines and MT_CKD continuum; the code of Koll and Cronin 2018; has a CO2 test (`Test03.runaway_with_co2`). README: numba has "a silent bug" with H2O + CO2 lines, so run without numba; LW only (shortwave: `ddbkoll/PyRADS-shortwave`, not checked) | build an OLR(T, CO2, humidity) table offline (found 2026-10-23) | **MIT** (GitHub API, 2026-10-23) | https://github.com/danielkoll/PyRADS, Zenodo doi:10.5281/zenodo.10525898 |
| LBLRTM (AER) | Fortran | reference line-by-line code; needs LNFL line files | the same, heavier to run | own licence: "for scientific and research purposes only", redistribution with the notice, not in commercial software (LICENSE.md, 2026-10-23) | https://github.com/AER-RC/LBLRTM |
| MT_CKD (AER) | Fortran | water vapour and other continua, used by PyRADS and LBLRTM | comes with the line-by-line code | none stated on GitHub (2026-10-23) | https://github.com/AER-RC/MT_CKD |
| RRTMG_LW (AER) | Fortran | band (correlated-k) longwave code, inside climlab | cross-check near Earth | **BSD-3-Clause** (GitHub API, 2026-10-23) | https://github.com/AER-RC/RRTMG_LW |
| ARTS | C++ | full line-by-line radiative transfer simulator | heavier alternative | GPL-3 or LGPL-3 (LICENSE.txt, 2026-10-23) | https://github.com/atmtools/arts |
| HAPI (HITRAN) | Python | line-by-line absorption cross sections only, no radiative transfer | not needed if PyRADS is used | not stated by the GitHub API (2026-10-23) | https://github.com/hitranonline/hapi |
| Fu-Liou (the user's thesis copy) | not checked (the albedo tables there are a MATLAB file) | band model used by CERES | cross-check near Earth only | not checked; read only, never copied here | local, see `CLAUDE.md` §Environment |

## Agreed for version 1 (user's OK, 2026-10-21)

Each value was read in the paper itself (PDF copies downloaded for reading only, not
kept in the repo). These are the version 1 parameters until the code exists; then the
rows the code uses move to the parameters table above.

**North, Cahalan and Coakley 1981** [`north1981`], "Energy balance climate models", Rev. Geophys.
Space Phys. 19(1), 91-121, doi:10.1029/RG019i001p00091. Copy read:
https://eisenman.ucsd.edu/courses/2024-sioc224/files/north-1981.pdf

| quantity | value | where in the paper |
|---|---|---|
| outgoing heat I = A + B·T (T in °C) | A = 203.3 W/m², B = 2.09 W/m²/°C | eq. 7, fit to northern hemisphere data (North and Coakley 1979) |
| heat spreading | D = 0.649 W/m²/°C (D/B = 0.310) | below eq. 30, from the observed T2 |
| ice-free planetary co-albedo, 50% cloud | about 0.70 (albedo 0.30) | text after eq. 8 |
| ice-covered planetary co-albedo | about 0.38 (albedo 0.62) | same place; Budyko's ice albedo 0.62 |
| ice edge (Budyko) | the -10 °C isotherm | section on Budyko's model |
| heat capacity, land (column of air) | C_L = 0.16·B years, about 1.06e7 J/m²/K | Table I text and notation list |
| heat capacity, ocean (75 m mixed layer) | C_W = 4.7·B years, about 3.1e8 J/m²/K | same |
| approximate annual sunlight shape | S(x) = 1 + S2·P2(x), S2 = -0.477 | eq. 3 |
| exact solution, used for check 2 | T_n = Q·H_n / (n(n+1)·D + B), T0 = (Q·H0 - A)/B | eqs. 27-31 |
| observed northern hemisphere, for check 3 | global mean T0 = 14.9 °C, T2 = -28.0 °C (equator minus pole = 42 °C) | Table I |

The two heat capacities in J/m²/K are worked out here from B and the number of years
(1 year = 3.156e7 s).

**Etminan, Myhre, Highwood and Shine 2016** [`etminan2016`], GRL 43, 12614-12623,
doi:10.1002/2016GL071930. Copy read:
https://courses.seas.harvard.edu/climate/eli/Courses/global-change-debates/Sources/CO2-saturation/more/Etminan_2016.pdf

| quantity | value | where |
|---|---|---|
| CO2 forcing | ΔF = [a1·(C-C0)² + b1·\|C-C0\| + c1·N + 5.36]·ln(C/C0); a1 = -2.4e-7, b1 = 7.2e-4 W/m²/ppm, c1 = -2.1e-4 W/m²/ppb (N = N2O in ppb) | Table 1 |
| valid range | CO2 180-2000 ppm (N2O 200-525 ppb) | Table 1 note |
| error against line-by-line | at most 3.6% (0.15 W/m²) | Table 1 |

**Goldblatt, Robinson, Zahnle and Crisp 2013** [`goldblatt2013`], "Low simulated radiation limit for
runaway greenhouse climates", Nature Geoscience 6, 661-667, doi:10.1038/ngeo1892.
Post-print read: https://dspace.library.uvic.ca/bitstreams/0008db2d-44f0-475b-b8b1-3603484a8496/download

| quantity | value | where |
|---|---|---|
| Simpson–Nakajima limit (most heat a moist planet can emit) | 282 W/m², clear sky | abstract; main text |
| sunlight absorbed by a pure steam atmosphere, today's Sun | 294 W/m² | abstract |

**Donohoe and Battisti 2011** [`donohoe2011`], "Atmospheric and surface contributions to planetary
albedo", J. Climate 24, 4402-4418, doi:10.1175/2011JCLI3946.1. Read: the revised
manuscript of 12 November 2010, https://atmos.uw.edu/~david/Donohoe_Battisti_Albedo.pdf
(numbers to recheck against the published version).

| quantity | value | where |
|---|---|---|
| planetary albedo from surface albedo α_s | α_P = R + α_s·(1 - R - A)² / (1 - R·α_s) | eq. 4 |
| observed global planetary albedo | 0.313 (ERBE) | Table 1 |
| atmospheric part R / surface part | 0.277 / 0.036 | Table 1 |
| observed global surface albedo | 0.117 | Table 1 |

## Open alternatives for the gaps (found 2026-10-21)

Status: all agreed by the user on 2026-10-21 (Wild et al. 2019, Wagner and Eisenman
2015, Rose's notes, and the CERES-SARB surface albedo by type).

**Wild et al. 2019** [`wild2019`], "The cloud-free global energy balance and inferred cloud radiative
effects", Clim. Dyn. 52, 4787-4812, doi:10.1007/s00382-018-4413-y. Open access, read
at https://pmc.ncbi.nlm.nih.gov/articles/PMC6439146/ (CERES-EBAF reference values).
For the cloud slider.

| quantity | value | where |
|---|---|---|
| sunlight arriving at the top of the atmosphere | 340 W/m² | Table 2 |
| reflected, all sky / clear sky | 100 / 53 W/m² | Table 2 |
| absorbed, all sky / clear sky | 240 / 287 W/m² | Table 2 (the text in Sect. 6 swaps the two; the table adds up) |
| sunlight reflected by clouds (shortwave cloud effect) | -47 W/m² | Table 2 |
| global surface albedo | 13.5% | text |

So the planet reflects 53/340 = 0.156 of sunlight without clouds and 100/340 = 0.294
with today's clouds (worked out here). Proposed slider: cloud reflection from none to
today's. More than today's needs a global cloud fraction, which has no source yet.

**Wagner and Eisenman 2015** [`wagner2015`], "How climate model complexity influences sea ice
stability", J. Climate 28, 3998-4014. Read at
https://website.whoi.edu/gfd/wp-content/uploads/sites/14/2018/10/Wagner-Eisenman-2015_227225.pdf
For frozen ocean.

| quantity | value | where |
|---|---|---|
| sea ice as enthalpy E: E < 0 is ice of thickness h = -E/L_f, E > 0 is open water at T = T_m + E/c_w | | eq. 1 and section 2c |
| latent heat of fusion of ice | L_f = 9.5 W yr m⁻³ (pure ice) | Table 1 |
| ice thermal conductivity | k = 2 W m⁻¹ K⁻¹ (pure ice) | Table 1 |
| ocean mixed layer | c_w = 9.8 W yr m⁻² K⁻¹, which is 75 m (from North and Coakley 1979) | Table 1, section 2d |
| range of D used in the literature | 0.4 to 0.66 W/m²/K | section 2d |
| smoothed albedo at the ice edge | used by Cahalan and North 1979 and Eisenman and Wettlaufer 2009; Wagner and Eisenman use a step | section 2b |

**Sunlight formula with tilt.** Brian Rose's open lecture notes [`rose2019`], "Insolation"
(https://nbviewer.jupyter.org/github/brian-rose/ClimateModeling_courseware/blob/master/Lectures/Lecture15%20--%20Insolation.ipynb):
cos(zenith) = sin φ sin δ + cos φ cos δ cos h; sunset hour angle from
cos h0 = -tan φ tan δ; daily mean from integrating between sunrise and sunset. The notes
follow Hartmann 1994, Global Physical Climatology, section 2.7 (book, not read). The
formula is geometry, so a check can test it: for a circular orbit, the annual global
mean must equal S0/4 for any tilt.

**Surface albedo by type: CERES-SARB surface properties** (NASA Langley) [`charlock2000`,
`briegleb1986`]. Found
2026-10-21 in the user's master's thesis code: Fu-Liou MATLAB port,
`albedo_emiss_IGBP.m` (a local copy, not public),
and the Fortran original `...\simple\albedo\albedo_emiss.f` ("Based on CERES-SARB surface
properties database", adapted by K. Markowicz, 2003). Contents: spectral albedo in the
15 Fu-Liou shortwave bands for 20 IGBP surface types, a sun-angle factor
(1 + d)/(1 + 2·d·cos z) with d per type, and spectral weights from MODTRAN by cos z and
precipitable water (clear sky).
- Chain of sources: the CERES SARB validation document (T. P. Charlock, NASA,
  https://ceres.larc.nasa.gov/documents/validation/pdf/CERES_VAL_SARB.pdf, read
  2026-10-21) says the CAGEX/SARB algorithms "used simplified surface optical properties
  based on Briegleb et al. (1986)", kept as NASA online maps, with some surface types
  updated from the 1998 CARE field campaign. Briegleb, Minnis, Ramanathan and Harrison
  1986, J. Climate Appl. Meteor. 25, 214-226 (AMS, paywalled here). How CERES uses the
  shapes: Rutan et al. 2009, JGR 114, D08125 (not read).
- In CERES the table gives the spectral **shape**; the level is then scaled to the
  satellite clear-sky albedo. The absolute values are first guesses, not observations.
- Broadband albedo worked out here by `tools/ceres_sarb_broadband_albedo.py` (reads the
  .m file as text; weights in the Fortran order, each set of 15 sums to 1). At
  cos z = 0.5, where the sun-angle factor is 1, and precipitable water 2.7 cm:

| IGBP type | broadband albedo | range over cos z 0.17-1 and water 0.02-2.7 cm |
|---|---|---|
| 17 ocean water | 0.072 | 0.056-0.087 |
| 2 evergreen broadleaf forest | 0.135 | 0.100-0.200 |
| 5 mixed forest | 0.153 | 0.124-0.206 |
| 10 grassland | 0.245 | 0.200-0.321 |
| 18 tundra | 0.176 | 0.125-0.264 |
| 16 barren/desert | 0.330 | 0.251-0.440 |
| 20 sea ice | 0.535 | 0.465-0.535 |
| 15 permanent snow/ice | 0.830 | 0.725-0.845 |
| 19 fresh snow | 0.833 | 0.722-0.849 |

- **Paint type to IGBP type, agreed by the user 2026-10-21 (session 3):** ocean = 17,
  land ice = 15, frozen ocean = 20, desert = 16, vegetation = 5 (mixed forest), barren
  = 18 (tundra).
- **Sun angle and water vapour, agreed by the user 2026-10-21 (session 3):** the
  sunlight-weighted cos z at each latitude, from the same sunlight geometry (Rose's
  notes, above); precipitable water at the 2.7 cm table node. 2.7 cm is too humid for
  the poles; it is the table node, not a measured value.

- **Frozen ocean changed to IGBP 15 (snow-covered ice), user 2026-10-21 (session 3)**,
  replacing IGBP 20 above: every frozen pixel, land or ocean, uses IGBP 15. Reason:
  cold sea ice keeps its snow (Light et al. 2022, below); IGBP 20 (0.535) is darker
  than bare melting ice, and with it a snowball thawed again at 0.86 x today's sun.

## Found in session 3 (2026-10-21), for `src/physics.js`

Each was searched for and read on 2026-10-21. PDFs went to a scratch folder for reading
only, not into the repo. Status: used in the code unless marked otherwise; the user
agreed each choice in the session 3 Q&A, but the step 2 results still wait for the OK.

**NASA NSSDCA Earth Fact Sheet** [`williams2024`],
https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html. Obliquity to orbit
23.44° (used, `OBLIQUITY_EARTH`); solar irradiance 1361.0 W/m² (used, same as the Venus
sheet); Bond albedo 0.294; orbital eccentricity 0.0167 (not used: circular orbit).

**Atmospheric reflection R and absorption A, worked out here** from Donohoe and Battisti
2011 eqs. 4-5 (one layer, R and A on each pass) and Wild et al. 2019 Table 2 global
fluxes: TOA in 340, reflected 53 (clear) / 100 (all sky), surface down 247 / 185,
surface up 33 / 25 W/m². Solution: clear R = 0.0862, A = 0.1957; today R = 0.2555,
A = 0.2192. The same equations then give 73 and 80 W/m² absorbed in the air, which are
Wild's Table 2 values. The Table 2 numbers were read through a page summary tool; they
add up (247 - 33 = 214 and 287 - 214 = 73), but recheck them against the table itself.
D&B report no global A (their Table 1 and Table A1 give only α_P, α_P,ATMOS = 0.277,
α_P,SURF = 0.036, surface albedo 0.117). D&B section 2, used as the physical argument:
"both the meridional structure of cloud fraction and solar zenith angle (Minnet 1999)
contribute to the meridional structure of αP,ATMOS"; A has "tropical values of order
25% and high latitude values of order 15%" (water vapour; not modelled, A is uniform).

**Cronin 2014** [`cronin2014`], "On the choice of average solar zenith angle", J. Atmos. Sci. 71(8),
2994-3003, doi:10.1175/JAS-D-13-0392.1. Author copy:
https://web.mit.edu/~twcronin/www/document/Cronin2014.pdf (MIT DSpace copy gave HTTP
429, the AMS page 403).
- Eq. 12, from Pierrehumbert 2010 eq. 5.38, albedo of a conservatively scattering
  layer: a_a = [(1/2 - γμ)(1 - e^(-τ*/μ)) + (1 - ĝ)γτ*] / [1 + (1 - ĝ)γτ*], γ = 3/4
  (Eddington). Section 2 values: clear sky τ* ≈ 0.12, ĝ = 0 (Rayleigh); cloudy sky
  τ* = 3.92 (3.8 cloud + 0.12 Rayleigh), ĝ = 0.843; sky 68.6% cloudy, 31.4% clear
  (ISCCP, Rossow and Schiffer 1999). Used for the shape of R(μ); the level is scaled so
  Earth's sunlight-weighted mean R equals the Wild values above (factors 1.0210 clear,
  1.0541 cloudy on the 5° grid, worked out here; close to 1, so the two sources agree).
- Supports the sunlight-weighted cos z chosen earlier: "for a cloudy sky with moderate
  optical thickness, the insolation-weighted zenith angle is essentially exact".

**Spiegel, Menou and Scharf 2008** [`spiegel2008`], "Habitable climates", ApJ 681(2),
1609-1623 (checked against CrossRef 2026-10-21), doi:10.1086/588089, arXiv:0711.4856 (v2
read; arXiv licence "assumed 1991-2003"). Table 1, model 3: I = A + B·T with
A = 2.033e5 erg cm⁻² s⁻¹, B = 2.094e3 erg cm⁻² s⁻¹ K⁻¹ (North's values), albedo
A3[T] = 0.475 - 0.225 tanh[(T - 268 K)/5 K]. Section 2.1: the transition is smooth over
263-273 K "to avoid albedo discontinuities, which are known to result in spurious
'small ice-cap' instabilities in EBMs (e.g., Held et al. 1981)". Used: only the shape,
ice share f = (1 - tanh((T - 268 K)/5 K))/2. Not used: their ice heat capacities (from
Williams and Kasting 1997: 9.2 C_l inside the transition, 2.0 C_l below 263 K).

**Light et al. 2022** [`light2022`], "Arctic sea ice albedo: Spectral composition, spatial
heterogeneity, and temporal evolution observed during the MOSAiC drift", Elementa 10(1),
000103, doi:10.1525/elementa.2021.000103, CC BY 4.0. Read at
https://epic.awi.de/id/eprint/56767/. Broadband albedo of dry, cold snow on sea ice
(spring) 0.76-0.88 (line averages); thick, bare, melting ice 0.64 ± 0.04; ponded ice down
to 0.1 at 1064 nm. Used as the reason frozen ocean takes IGBP 15 (0.83).

**Koll and Cronin 2018** [`koll2018`], PNAS 115(41), 10293-10298. Open at
https://pmc.ncbi.nlm.nih.gov/articles/PMC6187190/ (read 2026-10-21 through a page summary
tool; the quotes were checked against the full text on 2026-10-23, session 7 section). Outgoing longwave is "approximated as linear between about
220 K and 300 K", "with larger deviations from linearity above 300 K"; "Above surface
temperatures of ∼300 K the longwave feedback rapidly diminishes and linearity breaks
down". Their regression slope: B = 2.218 W/m²/K (not used). Used: the valid range of
A + B·T, 220-300 K, for the cold and hot events.

**What North's A and B were fitted to** (north1981, text after eq. 7 and the section on
infrared parameterisations, read 2026-10-21): "On the basis of data from the northern
hemisphere [North and Coakley, 1979]", and B = 2.09 "arises from applying I = A + BT to
the zonal climatological data and ignoring cloud cover". The data years, and so C0, are
in North and Coakley 1979 [`north1979`], J. Atmos. Sci. 36(7), 1189-1204: the AMS site
refused automated downloads (HTTP 403, a bot block) on 2026-10-21. North 1981 also
summarises Cess 1976 [`cess1976`], J. Atmos. Sci. 33(10), 1831-1843: outgoing heat with
a cloud term, I = A1 + A2·Ac + (B1 + B2·Ac)·T, northern hemisphere A1 = 257, A2 = -91,
B1 = 1.63, B2 = -0.11 (not used; a candidate for clouds that also change outgoing heat).

Searched, not used (pointers only): Perovich et al. 2002 [`perovich2002`], JGR 107(C10), 8044,
doi:10.1029/2000JC000438 (SHEBA sea ice albedo; values not read); Minnett 1999,
J. Climate 12, 147-158 (cited by D&B); Held, Linder and Suarez 1981 (cited by Spiegel
et al.); Li 2017 comment on Cronin 2014 and Cronin's 2017 reply, J. Atmos. Sci. 74(5).

## Found in session 4 (2026-10-22): C0 for the CO2 slider

Read on 2026-10-22. PDFs and the data file stay outside the repo
(a local copy, not public). Status: used in the code (`CO2_REF`, `N2O_REF`, `CO2_TODAY`,
`co2Forcing`) since the user's OK for the CO2 slider on 2026-10-22.

**North and Coakley 1979** [`north1979`], J. Atmos. Sci. 36(7), 1189-1204 (PDF from the
user). A = 203.3 W/m² and B = 2.09 W/m²/°C come from "a least squares fit of (5) to the
00, 11 and 20 modes of Tables 1b and 2b" (p. 1192), for the symmetrized northern
hemisphere. Table 1b: 1000 mb temperatures from Crutcher and Meserve 1970 (years not
checked). Table 2b: infrared flux "obtained from satellite observations (Ellis and
Vonder Haar, 1976)". The paper gives no data years.

**Ellis and Vonder Haar 1976** [`ellis1976`], Atmospheric Science Paper 240, Colorado
State University (NASA-CR-149319, PDF from NASA NTRS). Table 1: 29 months of satellite
data, 1964 Jul-Dec, 1965 Jan-Mar, 1966 May-Jul, 1968 Oct-Dec, 1969 Jan-Aug and Oct,
1970 Jan and Apr-Jun, 1971 May.

**C0 = 322.47 ppm** (use 322.5): the Mauna Loa de-seasonalized CO2 [`noaa_mlo_co2`] of
those 29 months, averaged by calendar month and then over the 12 months, as the report
composites mean months. `tools/c0_from_mauna_loa.py <co2_mm_mlo.txt>`. Other averages of
the same months: 322.75 ppm (plain mean, de-seasonalized), 323.05 ppm (plain mean of the
monthly means); the 29 months span 319.38 to 325.99 ppm. With the 5.36 W/m² log term of
Etminan et al. 2016 Table 1, that span is about 0.11 W/m² and the choice of average
about 0.01 W/m². C0 belongs to the satellite months: the outgoing heat in the fit was
measured then.

**Etminan's c1 term** (etminan2016 Table 1 footnote, read 2026-10-22): "For terms within
the square brackets, the gas concentrations are the mean of the initial and final
concentrations ... when the concentrations of those overlapping gases are also
changing". N2O does not change in this model, so N is the N2O of the model's Earth.

**N2O_REF = 294.9 ppb** (294.93): IPCC AR6 WGI Annex III Table A3.1 [`ipcc2021annex3`],
global annual means at the surface, weighted by the 29 satellite months per year
(`tools/c0_from_mauna_loa.py <co2_mm_mlo.txt> <table_A3.1_historical_abundances.csv>`);
1964-1971 span 293.6 to 296.5 ppb. Any value in that span moves the c1 term by under
0.001 W/m².

**CO2_TODAY = 427.4 ppm** (427.35): Mauna Loa [`noaa_mlo_co2`], mean of the 12 monthly
means of 2025, the latest complete year in the file (same tool).

**Check 8** (`tests/run-checks.mjs`): Etminan's own example, 2015 CO2 399 ppm against
278 ppm with N2O 328 and 270 ppb, "yield RFs of 1.95" W/m² (section 5); the formula
gives 1.944 (the paper rounds the concentrations to whole ppm). Doubling C0 gives
3.82 W/m².

## Found in session 5 (2026-10-22): the Earth preset and the 1964-1971 albedo

Status: used in the code since the user's choices on 2026-10-22 (`SCOPE.md` §Amendments).

**Earth map:** CERES 10-minute IGBP map [`ceres_igbp_map`]; grouping and layout in the
bib note and in `tools/earth_preset_from_igbp.py`. Natural Earth was checked first:
"All versions of Natural Earth raster + vector map data found on this website are in
the public domain" (https://www.naturalearthdata.com/about/terms-of-use/, read
2026-10-22), but it has land, ocean and glaciers only, no deserts or tundra.

**All-sky albedo of 1964-1971 = 0.304** (0.3038): Ellis and Vonder Haar 1976 [`ellis1976`],
"Mean annual radiation budget" table (report p. 48, PDF page 54), 10-degree zones
weighted by area, `tools/albedo_1964_1971.py`. Reflected 103.3 W/m² of 340 (`ALLSKY` in
`src/physics.js`; Wild et al. 2019's surface fluxes kept). Same table: outgoing infrared
235.6 W/m² (235.8 if the damaged 75 S value is 163.3, as NET = ABS − IR requires),
absorbed 236.7 W/m². For comparison, North's A + B·T0 = 234.4 W/m², while the CERES-EBAF
albedo 0.294 (Wild 2019) lets 240 W/m² in: that gap of about 4 W/m² warmed the model's
Earth by about 2 °C.

**Not used:** the clear sky stays Wild's CERES-EBAF value (53 W/m²); the 1964-1971 data
have no clear-sky split.

## Found in session 6 (2026-10-23): why the Earth preset's gradient is small
No new number enters the model. `tools/zonal_gap_1964_1971.mjs` compares the Earth
preset with the zonal table of Ellis and Vonder Haar 1976 [`ellis1976`] (values as read
in `tools/albedo_1964_1971.py`); results in `DIARY.md` 2026-10-23 and
`learnings/high-latitudes-too-dark-not-d.md`. D stays North et al. 1981 (user,
2026-10-23).

### Outgoing heat beyond 220-300 K: search of 2026-10-23 (CrossRef and arXiv; Semantic Scholar rate-limited)
Nothing here is used yet. Read and measured:
- **Haqq-Misra et al. 2016** [`haqqmisra2016`], ApJ 827, 120, doi:10.3847/0004-637X/827/2/120,
  arXiv:1605.07130. OLR(T, pCO2) and planetary albedo fits, 150-350 K, 1e-5 to 35 bar.
  Coefficients: ApJ supplement apjaa2942.tar.gz (IOP copyright page; kept outside the
  repo in (a local copy, not public), licence for committing numbers not yet
  checked). Measured with `tools/olr_haqqmisra2016.py`: wrong-sign CO2 forcing near C0,
  slope 1.20 W/m²/K at 288 K (note `literature/notes/haqqmisra2016.md`).

Found, not read (pointers):
- Williams and Kasting 1997, "Habitable planets with high obliquities", Icarus 129, 254,
  doi:10.1006/icar.1997.5759 (paywalled). The older OLR and albedo fits; D scaling.
- Vladilo et al. 2013, ApJ 767, 65, doi:10.1088/0004-637X/767/1/65, arXiv:1302.4566 (EBM
  with surface pressure as a parameter); Vladilo et al. 2015, ApJ 804, 50,
  doi:10.1088/0004-637X/804/1/50, arXiv:1504.07474 (ESTM: column calculations, transport
  parameterised; checked against a 3D model for rotation 0.5-2, insolation 0.75-1.25,
  pressure 0.3-10 bar, radius 0.5-2, per the abstract).
- Biasiotti et al. 2022, MNRAS, doi:10.1093/mnras/stac1642, arXiv:2206.05151 (EOS-ESTM:
  radiative transfer for non-terrestrial compositions, clouds by temperature).
- Kadoya and Tajika 2014, ApJ 790, 107, doi:10.1088/0004-637X/790/2/107 (uses the
  Williams and Kasting scheme, per Haqq-Misra et al. 2016).
- Seeley and Jeevanjee 2021, GRL, doi:10.1029/2020GL089609 (H2O windows and CO2 radiator
  fins: clear-sky OLR above about 300 K).
- Jeevanjee et al. 2021, J. Climate, doi:10.1175/JCLI-D-19-0756.1 (an analytical,
  state-dependent clear-sky CO2 forcing).
- Feng et al. 2023, Environ. Res. Lett., doi:10.1088/1748-9326/acfb98 (humidity and the
  OLR-surface temperature relation).
- Kovalevsky 2016, doi:10.5890/dnc.2016.09.004, and Kovalevsky and Alekseev 2018,
  doi:10.5890/dnc.2018.06.009 (nonlinear OLR in energy balance models).
- Yang et al. 2016, ApJ 826, 222, doi:10.3847/0004-637X/826/2/222, arXiv:1809.01397
  (abstract read): seven 1D radiation codes, clear sky, moist adiabats, 250-360 K; OLR
  differences grow with temperature "and reach 10-20 Wm^-2", shortwave "up to 60 Wm^-2";
  line-by-line codes agree better than band codes. RRTMG is not among the seven.

## Found in session 7 (2026-10-23)

### Koll and Cronin 2018 [`koll2018`], read against the full text
The PMC copy (https://pmc.ncbi.nlm.nih.gov/articles/PMC6187190/) was downloaded as HTML on
2026-10-23 and searched directly, not through a summary tool. The three quotes in the
session 3 entry are word for word in it ("Above surface temperatures of ∼300 K ..." is in
"Application to Earth and Other Planets"). Their PyRADS setup (Materials and Methods),
the like-for-like reference for `tools/olr_pyrads/`:
- "Our vertical resolution is 60 grid points, evenly distributed in log space between
  10−4 and 1 times the surface pressure" (the same spacing as PyRADS `make_grid`);
- "1 bar of dry background air (N2−O2)"; the isothermal stratosphere "colder than the
  coldest surface temperature we consider (for H2O calculations, 150 K)", with the
  tropopause water vapour amount;
- "Our default resolution is 0.01 cm−1. Our H2O calculations cover the spectrum between
  1 cm−1 and 3,500 cm−1"; Lorentz lines cut 25 cm−1 from the centre, the H2O "pedestal"
  subtracted; MT_CKD version 3.2; HITRAN 2016;
- the Earth-like case: "a bulk relative humidity of 50% and 400 ppm of CO2".
The one checkable number in the text: with H2O only and 100% relative humidity, "λ stays
within ±10% of 2.2 W·m−2·K−1 over a temperature range of 60 K, starting at 218 K and
ending at 278 K". Regression to CERES-EBAF v4 clear sky (March 2000 to September 2017)
against NCEP near-surface air: A = −339.647 W/m², B = 2.218 W/m²/K, Ts in K. Their OLR
values themselves are only in the figures.

### Too-dark high latitudes: search of 2026-10-23 (CrossRef; Semantic Scholar rate-limited)
Nothing here is used yet. Found, not read (pointers; metadata from CrossRef):
- Robock 1980, "The Seasonal Cycle of Snow Cover, Sea Ice and Surface Albedo", Mon.
  Wea. Rev. 108(3), 267-285, doi:10.1175/1520-0493(1980)108<0267:TSCOSC>2.0.CO;2 (AMS,
  which blocks automated downloads). From the 1970s, close to 1964-1971: the first
  candidate for winter snow and sea ice by latitude.
- Walsh and Johnson 1979, "An Analysis of Arctic Sea Ice Fluctuations, 1953-77", J.
  Phys. Oceanogr., doi:10.1175/1520-0485(1979)009<0580:AAOASI>2.0.CO;2 (AMS): Arctic sea
  ice over years that include 1964-1971.
- Estilow, Young and Robinson 2015, "A long-term Northern Hemisphere snow cover extent
  data record for climate studies and monitoring", Earth Syst. Sci. Data 7(1), 137-142,
  doi:10.5194/essd-7-137-2015, CC BY 3.0: the NOAA snow cover climate data record.
- Stephens et al. 2015, "The albedo of Earth", Rev. Geophys. 53(1), 141-163,
  doi:10.1002/2014RG000449 (Wiley): a review; a candidate for albedo by latitude, cloudy
  and clear parts.
- Stubenrauch et al. 2013, "Assessment of Global Cloud Datasets from Satellites", Bull.
  Amer. Meteor. Soc. 94(7), 1031-1049, doi:10.1175/BAMS-D-12-00117.1: cloud amount from
  many satellite records; a candidate for cloud by latitude.
- Donohoe and Battisti 2011 [`donohoe2011`], already used for R and A: its split of
  planetary albedo into atmosphere and surface parts by latitude is the first thing to
  read, since the paper is already in use.
No source found yet for Antarctic sea ice in 1964-1971.

## Found in session 8 (2026-10-24): clouds in the outgoing heat column

### Wild et al. 2019 [`wild2019`] Table 2, read against the page itself
The PMC HTML (https://pmc.ncbi.nlm.nih.gov/articles/PMC6439146/) was downloaded on
2026-10-24 and Table 2 extracted from it directly, not through a summary tool. The
shortwave rows in the session 2 entry above are as recorded (340, -100 / -53, 240 / 287,
-47 W/m²). The longwave rows at the top of the atmosphere, reference estimates (CERES-EBAF,
Loeb et al. 2018; clear sky by Cess and Potter 1987 Method II):

| quantity | value | where |
|---|---|---|
| outgoing heat, all sky / clear sky ("Thermal up") | 239 / 267 W/m² | Table 2 |
| longwave cloud effect ("Thermal CRE TOA") | 28 W/m² | Table 2 |
| net cloud effect | -19 W/m² | Table 2 |

For the cloud layer (user, 2026-10-24): the heat the clouds hold back, and the clear-sky
value a PyRADS column at Earth's temperatures should come near.

### The anvil-cloud top: a fixed temperature
- **Hartmann and Larson 2002**, "An important constraint on tropical cloud-climate
  feedback", Geophys. Res. Lett. 29, doi:10.1029/2002GL015835: the fixed anvil
  temperature (FAT) hypothesis. Not read: the author copy (people.atmos.ucla.edu) did not
  resolve on 2026-10-24. As summarised by Kuang and Hartmann 2007: the temperature at the
  level where clear-sky radiative cooling drops, and so that of the anvils, "should remain
  approximately the same as the surface temperature changes", because water vapour is the
  main emitter up there and its amount follows Clausius-Clapeyron.
- **Kuang and Hartmann 2007**, "Testing the Fixed Anvil Temperature Hypothesis in a
  Cloud-Resolving Model", J. Climate 20, 2051-2057, read as PDF
  (https://sites.harvard.edu/kuang/files/2022/03/KuangHartmann_20071.pdf): "the anvil
  temperature changes by less than 0.5 K with a 2-K change in SST" (abstract); also
  unchanged "with other changes in the system such as the doubled CO2 mixing ratio". The
  anvil temperature itself is only in the figures.

- **Zelinka and Hartmann 2011**, "The observed sensitivity of high clouds to mean surface
  temperature anomalies in the tropics", J. Geophys. Res. 116, D23103,
  doi:10.1029/2011JD016459, read as PDF (https://atmos.uw.edu/~dennis/Zelinka_HartmannJGR11.pdf)
  on 2026-10-24. Satellite data (CloudSat, MODIS, AIRS, ISCCP), year-to-year changes:
  tropical high clouds rise with warming, and "the shift in cloud profile is accompanied
  by smaller changes in cloud top temperature (i.e., the response is more isothermal than
  in models)". The tropical mean ISCCP cloud-top profile peaks "in the 180-310 hPa bin";
  the clear-sky convergence "exhibits a large peak at 200 hPa". In temperature, the
  CloudSat changes are largest "between 200 and 220 K", and "the greatest reductions in
  cloud top occurrence occur at the pressure of peak mean cloud top occurrence", so the
  mean anvil top lies between 200 and 220 K (inferred here; the profile itself is only in
  their Fig. 9). Their ZH10 estimate, through a GCM study: rising tropical high clouds add
  0.5 W m-2 K-1 to the global longwave cloud feedback. Caveat in the same paper: the
  observed high-cloud cover falls by about 1% per K of tropical warming.

Found, not read (pointers):
- Seeley, Jeevanjee and Romps 2019, "FAT or FiTT: are anvil clouds or the tropopause
  temperature invariant?", GRL (PDF at romps.berkeley.edu/papers/pubdata/2017/fitt/17fitt.pdf):
  per a search summary, the anvil temperature warms by about 40% as much as the surface.
- Zelinka and Hartmann 2010, J. Geophys. Res.: the positive longwave cloud feedback of
  climate models, explained by FAT (per a search summary). Thompson et al. 2017: FAT
  extended beyond the tropics (per the same summary).
- Myhre et al. 1998, GRL: cloud masking of the CO2 forcing (per a 2025 ACP paper,
  https://acp.copernicus.org/articles/25/9075/2025/acp-25-9075-2025.html). No source
  read yet for the all-sky to clear-sky ratio of the CO2 forcing.

### The ice-belt tipping point the user found (2026-10-24)
- **Rose, Cronin and Bitz 2017** [`rose2017`], "Ice Caps and Ice Belts: The Effects of
  Obliquity on Ice-Albedo Feedback", ApJ 846, 28, doi:10.3847/1538-4357/aa8306 (CrossRef
  metadata). Not read (MIT DSpace HTTP 429); the author's blog post was: "the “ice belt”
  climate is easily destabilized by the ice-albedo feedback". No number from it is used;
  it explains `learnings/ice-belt-tipping-point.md`.
- **Strogatz, "Nonlinear Dynamics and Chaos"** (textbook; section on saddle-node
  bifurcations, "ghosts and bottlenecks"): the time spent passing a fold grows like
  1/√(distance past it). Not read here; cited from general knowledge for
  `learnings/lingering-past-a-tipping-point.md`, where the model's own runs show the law.
  A citable edition and page are still to add.

### Still missing (2026-10-24)
All three found in session 9 (next section): the skin law (Leconte et al. 2013) and
Earth's tropopause (U.S. Standard Atmosphere 1976, 216.65 K); the anvil temperature
(Jeevanjee and Fueglistaler 2020, 220 K); the ratio (Kramer et al. 2021, 1.24).
- A source for the skin-temperature law T_skin = T_e / 2^(1/4) (a standard gray-atmosphere
  result; e.g. Pierrehumbert 2010, "Principles of Planetary Climate", not checked) and for
  Earth's tropopause temperature, before Tstrat enters the table.
- A sourced anvil temperature (Zelinka and Hartmann 2011 give 200-220 K only by inference).
- The all-sky to clear-sky ratio of the CO2 forcing, to check the cloud layer's 19%.

## Found in session 9 (2026-10-24): the missing sources for the outgoing heat table

### The anvil temperature: 220 K
- **Jeevanjee and Fueglistaler 2020** [`jeevanjee2020`], "Simple Spectral Models for
  Atmospheric Radiative Cooling", J. Atmos. Sci. 77(2), 479-497,
  doi:10.1175/JAS-D-18-0347.1. Abstract read (CrossRef, 2026-10-24); full text not read
  (AMS, automated downloads blocked). Clear-sky spectral models checked against
  line-by-line: "We also link the upper-tropospheric kink in radiative cooling to the
  distribution of H2O absorption coefficients, and from this derive an analytical
  expression for the kink temperature Tkink ≈ 220 K." The kink is where clear-sky
  cooling drops, the level Hartmann and Larson 2002 tie the anvils to.
  **Used (user's OK, 2026-10-24, session 9):** the anvil (cloud-top) temperature, 220 K. It
  follows from water vapour's spectroscopy, not from Earth's climate state, so it holds
  on a painted planet too (the rule of 2026-10-23). The test of 2026-10-24 used the
  nearest column level, 221.9 K.
- **Jones, Stengel and Stier 2024** [`jones2024`], ACP 24, 5165-5180,
  doi:10.5194/acp-24-5165-2024, CC BY 4.0, HTML read in part 2026-10-24. Satellite
  tracking of deep convective clouds over Africa: "While the more clustered anvils have a
  colder average anvil CTT, this decrease plateaus below 220 K, indicating that the
  reduction in clear-sky cooling below this temperature may cap the anvil CTT for larger
  DCCs." Observational support; no number from it is used.
- **Seeley, Jeevanjee and Romps 2019** [`seeley2019`], GRL 46(3), 1842-1850,
  doi:10.1029/2018GL080096, read as PDF from the NOAA repository
  (https://repository.library.noaa.gov/view/noaa/63922; romps.berkeley.edu refused
  connections) on 2026-10-24. Cloud-resolving runs at 260-310 K: the anvil temperature
  moves by "23–37% of ΔTs" (earlier studies 20-50%); the radiative tropopause by only
  1.6-1.7 K. Upper-tropospheric detrainment peaks "between 210–220 K". Caveat: what
  matters for radiation is "the average temperature at which the cloud optical depth
  equals 1 (looking down from space)", not the cloud-fraction peak. Not used for a
  number; it sizes the error of a fixed anvil temperature (2 to 4 K of anvil warming on a
  planet 10 K warmer).
- Not obtained: Hartmann and Larson 2002 (people.atmos.ucla.edu no longer exists,
  NXDOMAIN; no Wayback copy; Wiley 403). Seidel and Yang 2022, J. Climate 35,
  "Temperatures of Anvil Clouds and Radiative Tropopause in a Wide Array of
  Cloud-Resolving Simulations" (per Jones et al. 2024, CO2 heating gives anvil
  temperatures consistent with FAT): not read (AMS).

### The skin-temperature law and Earth's tropopause
- **Leconte et al. 2013** [`leconte2013`], Nature 504, 268-271, doi:10.1038/nature12827,
  read as arXiv:1312.3337v1 (Methods section 4) on 2026-10-24. The law: "Tskin =
  Teq/2^1/4, where Teq ≡ [(1 − A)F/σ]^1/4". It is a gray-atmosphere result: "the upward
  and downward emission from the optically thin upper atmosphere must both be equal to
  half the absorption of upward infrared flux, explaining the usual 2^−1/4 factor".
  **Caveat in the same section:** a non-gray stratosphere "can be much colder than the
  skin temperature". For an ozone-free Earth-like planet under today's Sun they get
  140 K, and cite 140-145 K (Le Hir et al. 2013), about 150 K (Wolf and Toon 2013) and
  140-150 K (Wordsworth and Pierrehumbert 2013). Their 1D model fixes the stratosphere at
  200 K.
- **U.S. Standard Atmosphere 1976** [`ussa1976`], NOAA-S/T 76-1562, NASA-TM-X-74335,
  NTRS 19770009539 (public use permitted), Tables 2 and 4 read from page images on
  2026-10-24. T0 = 288.15 K at sea level, -6.5 K/km up to 11 km, isothermal from 11 to
  20 km, then warming (+1.0 and +2.8 K/km) up to 47 km. The tropopause is therefore at
  288.15 - 6.5 × 11 = **216.65 K** (worked out here). An idealized mid-latitude mean
  profile; the tropical tropopause is colder.
- Check (worked out here): Earth's 240 W/m² of absorbed sunlight (Wild et al. 2019) gives
  Teq = 255.1 K and Tskin = 214.5 K, 2.2 K below the standard tropopause. The agreement
  holds only for air with ozone (next entry); Leconte et al. put an ozone-free
  stratosphere 60-75 K lower.
- **Used (user's OK, 2026-10-24, session 9):** Tstrat in the PyRADS table follows the
  skin law, Tstrat = (absorbed sunlight / 2σ)^(1/4), σ = 5.670374419e-8 W m-2 K-4
  (exact, NIST CODATA, https://physics.nist.gov/cgi-bin/cuu/Value?sigma, read
  2026-10-24); the table assumes Earth-like air with ozone.
- **Pierrehumbert 2011** [`pierrehumbert2011`], Physics Today 64(1), 33-38,
  doi:10.1063/1.3541943, author PDF searched 2026-10-24. Does not state the skin law.
  "in situ absorption of solar radiation can make the stratospheric temperature increase
  with height. Ozone facilitates such absorption on Earth"; Earth's CO2 band centre
  radiates from "the upper stratosphere, which is considerably warmer than the
  tropopause". An isothermal stratosphere in the PyRADS column misses that warm layer.
- Not checked: Pierrehumbert 2010, "Principles of Planetary Climate" (cited by Leconte
  et al. for the non-gray stratosphere; no open copy looked for).

### Clouds hiding the CO2 forcing: the check passes
- **Kramer et al. 2021** [`kramer2021`], GRL 48, e2020GL091585,
  doi:10.1029/2020GL091585, PDF from White Rose eprints 174406, read in part on
  2026-10-24. "For the LW Cl, we use a constant of 1.24, derived by dividing clear-sky and
  all-sky double-call radiative transfer calculations of CO2 IRF from models (Smith et
  al., 2018)". So clouds hide 1 - 1/1.24 = 19.4% of the instantaneous CO2 forcing.
- **Jeevanjee et al. 2021** [`jeevanjee2021`], J. Climate 34(23), 9463-9480,
  doi:10.1175/JCLI-D-19-0756.1, PDF from the NOAA repository (43139), read in part on
  2026-10-24. Clouds "do reduce global mean CO2 forcing by 20%–25%" (citing Pincus et al.
  2020 and Huang, Tan and Xia 2016).
- **Check (worked out here):** the PyRADS column at 288 K with the 0.209 deck at 221.9 K
  gives 3.93 / 3.18 = 1.236 (19.1% hidden); with ISCCP's 0.686 deck at 631 hPa, 1.228.
  Both sit at Kramer's 1.24 and just under Jeevanjee's 20-25%. One opaque deck sized to
  Earth's 28 W/m² hides about the right share.
- Found, not read (pointers): Smith et al. 2018, GRL 45, 12023-12031,
  doi:10.1029/2018GL079826 (the source of 1.24); Huang, Tan and Xia 2016, JGR 121,
  2780-2789, doi:10.1002/2015JD024569; Pincus et al. 2020 (RFMIP benchmarks); Andrews
  and Forster 2008, "about 0.5 W/m²" of 2xCO2 instantaneous forcing hidden by clouds in
  CMIP3 models (per a search summary of the review by Andrews, Gregory, Forster and Webb
  2012, Surv. Geophys. 33, 619-635, doi:10.1007/s10712-011-9152-0); Schmitt and
  Randall 1991, JGR, "Effects of surface temperature and clouds on the CO2 forcing"
  (abstract via Consensus: clear-sky 5.0 against all-sky 4.3 W/m² at the CO2 tropopause,
  one GCM, July). Etminan et al. 2016 Table S1 lists their own instantaneous clear-sky
  and all-sky longwave forcings (main text, section 3.1), the like-for-like source, but
  the supplement is on Wiley (HTTP 403): ask the user if it is ever needed.

### The table's corners (ground colder than the air above)
- **Schmithüsen et al. 2015** [`schmithusen2015`], GRL 42(23), 10422-10428,
  doi:10.1002/2015GL066749, CC BY-NC-ND 4.0, abstract read 2026-10-24 (CrossRef). Over
  central Antarctica "the emission to space is higher than the surface emission; and the
  greenhouse effect of CO2 is around zero or even negative"; more CO2 there "leads to an
  increased long-wave energy loss to space". Supports the sign of the cold-corner rule
  (`SCOPE.md` §Amendments, session 9): a column whose ground is colder than the
  stratosphere keeps the global stratosphere, and its air lets out more heat than the
  ground emits. No number from it is used.
- Seeley et al. 2019 (above), for the warm corner: "the very tallest clouds (i.e., the
  zero crossing of the cloud fraction profile) must keep pace with the rising tropopause
  in order to maintain radiative-convective equilibrium". So no cloud top above the
  tropopause: where the stratosphere is warmer than 220 K, the cloud top is the
  tropopause.

## Found in session 10 (2026-10-25): the hot end of the outgoing heat table

### Where water vapour stops being dilute: 318 K over 1 bar of dry air
- **Pierrehumbert and Ding 2016** [`pierrehumbert2016`], "Dynamics of atmospheres with a
  non-dilute condensible component", Proc. R. Soc. A 472(2190), 20160107,
  doi:10.1098/rspa.2016.0107 (metadata from CrossRef, 2026-10-25). Read 2026-10-25 in the
  arXiv version (1608.03294, through ar5iv), through a page summary tool; the quotes below
  are as it returned them, not yet checked against the published PDF.
  - Section III.1.1: they "adopt the criterion that nondilute effects begin to become
    significant at a temperature such that the saturation vapor pressure at the surface
    equals 10% of" p_a0 (the dry air's surface pressure), which "corresponds approximately
    to a 10% molar concentration of the condensible"; "the atmosphere becomes strongly
    nondilute at somewhat higher temperatures".
  - Table 1, H2O: T_nd = 280 K at p_a0 = 0.1 bar, **318 K at 1 bar**. (CO2 as the
    condensible: 151 K and 170 K; not our case, since CO2 is a trace gas here.)
  - Section I: "The hydrological cycle on Earth would edge into nondilute behavior if the
    planet were as little as 20C warmer."
  - Abstract: "The relative humidity of the condensible component tends towards 100% as
    the atmosphere becomes more nondilute, which has important implications for runaway
    greenhouse thresholds." Section VI: "dilute atmospheres can be inhibited from entering
    into a runaway by subsaturation".
  - Section V.4, an idealized 3D run with their gray radiation scheme, N2-O2 air,
    insolation raised to 450 W/m²: "The relative humidity first stays constant at 45%
    until the T_s reaches 315 K and then it continue to rise towards unity as the planet
    warms." (Gray radiation and a relative humidity read off against 1D curves, so a
    supporting number only.)
  - Section V.4 also quotes about 282 W/m² for the pure-steam (Komabayashi-Ingersoll)
    limit and about 320 W/m² for the maximum emission in Leconte et al. 2013 (not used).
- **Check (worked out here):** with PyRADS's own saturation curve (`get_satvps`, triple
  point 611 Pa at 273.15 K, L = 2.493e6 J/kg, constant), the saturation vapour pressure
  reaches 10% of the column's 1 bar of dry air (`ps_dry = 1e5`) at **318.1 K**; Bolton's
  1980 curve gives 318.9 K. At 318 K the column at RH 50% holds 4.7% vapour by volume;
  saturated air would hold 9.0%.
- **Koll and Cronin 2018** [`koll2018`], Methods, read 2026-10-25 through a page summary
  tool: their moist adiabat is "valid in both the dilute (dry atmosphere) and the
  nondilute (steam atmosphere) limits"; "For subsaturated atmospheres we assume relative
  humidity is vertically uniform." No upper limit on surface temperature is stated there.
  So the adiabat (Ding and Pierrehumbert's, which PyRADS uses) holds past 318 K; the
  fixed relative humidity is what fails.
- **PyRADS** `pyrads/VerticalStructure.py`, line 22: "NOTE: q = RH*qsat is only valid if
  water vapor is dilute!"
- Found, not read (pointer): Ding and Pierrehumbert 2016, "Convection in
  condensible-rich atmospheres", ApJ 822, 24, doi:10.3847/0004-637X/822/1/24 (the moist
  adiabat PyRADS integrates, its eq. 12).

### The CO2 frost point
- **Span and Wagner 1996** [`span1996`], "A New Equation of State for Carbon Dioxide
  Covering the Fluid Region from the Triple-Point Temperature to 1100 K at Pressures up
  to 800 MPa", J. Phys. Chem. Ref. Data 25(6), 1509-1596, doi:10.1063/1.555991 (metadata
  from CrossRef). NIST reprint https://srd.nist.gov/jpcrdreprint/1.555991.pdf, read
  2026-10-25 on the page image itself (p. 1521, section 3.4; PDF in a scratch folder,
  not kept). Sublimation pressure, eq. 3.12:
  ln(p_sub/p_t) = (T_t/T)·[a1·(1 - T/T_t) + a2·(1 - T/T_t)^1.9 + a3·(1 - T/T_t)^2.9],
  T_t = 216.592 K, p_t = 0.51795 MPa, a1 = -14.740846, a2 = 2.4327015, a3 = -5.3061778.
  Uncertainty ±50 Pa below 170 K. "fitted to data at temperatures above 154 K"; the data
  of Bryson et al. (70-103 K) deviate by at most 0.01 Pa above 85 K.
  Transcription check: the equation gives p_sub = 101325 Pa at 194.6855 K, as the paper
  states.
- **Check (worked out here, scratch script, eq. 3.12 inverted):** the frost point of CO2 at 1 bar
  is 127.3 K at 180 ppm, 130.2 K at 322.5, 133.9 at 645, 137.9 at 1290 and 140.5 K at
  2000 ppm. So the table's cold end, 150 K ground, never holds CO2 frost.
- In the planned table's columns (RH 50%, 60 levels, PyRADS's own profiles), CO2 frosts
  only where the stratosphere is coldest, at the tropopause (near 0.5 bar over 150 K
  ground): over 150 K ground it frosts below Tstrat 123.5 K at 180 ppm, 127.1 K at 322.5,
  131.4 K at 645, 135.2 K at 1290 and 138.6 K at 2000 ppm. The page's dimmest planet
  (luminosity 0.5 at 1.6 AU, all ice) absorbs 30.0-31.0 W/m², a skin-law Tstrat of
  127.6-128.6 K, so the frost corner can be reached at 645 ppm and above.
- Found, not read (pointer, for the later cold trap): Forget and Pierrehumbert 1997,
  "Warming Early Mars with Carbon Dioxide Clouds That Scatter Infrared Radiation",
  Science 278(5341), 1273-1276, doi:10.1126/science.278.5341.1273 (metadata from
  CrossRef, 2026-10-25).

## Session 12 (2026-10-26): the cloud cover and the CO2 forcing

### Cover 0.2065, from the observed temperature profile
- **Used (user's choice, 2026-10-26):** cover 0.2065 = 28 / 135.58 W/m². 28 W/m² is the
  longwave cloud effect of Wild et al. 2019 Table 2 (above); 135.58 W/m² the area-mean
  heat a black cloud at 220 K traps over the profile T0 + T2 P2 of North et al. 1981
  Table I (T0 14.9 °C, T2 -28.0 °C, the northern hemisphere, mirrored south), from the
  full PyRADS table at 322.5 ppm and Tstrat 214.39 K. Worked out here with
  `tools/olr_pyrads/cover_refit.py`; numbers in `DIARY.md` 2026-10-26.
- Replaces 0.2047 (the single 288 K column of the pilot). On the Earth preset's own map
  the same fit gives 0.1990.

### CO2 cools the stratosphere: the size of that adjustment
- **IPCC AR6 WGI Chapter 7** (Forster et al. 2021), read 2026-10-26 in the plain-text copy
  https://plaintextipcc.com/IPCC_AR6_WGI_Chapter_07.html through a page summary tool (not
  yet checked against the published PDF). Table 7.3, adjustments to the CO2 forcing at the
  top of the atmosphere "as a fraction of the SARF" (Smith et al. 2018b row): stratospheric
  temperature +30%, troposphere including the surface -1% (tropospheric temperature -16%,
  surface temperature -6%, water vapour +6%, surface albedo +3%, clouds +12%). Table 7.4:
  2xCO2 SARF 3.75 W/m², tropospheric adjustments +0.18, ERF 3.93 ± 0.47 W/m². Section
  7.3.2.1: "This increases the SARF due to doubling CO2 slightly from 3.71 W m-2 in AR5 to
  3.75 W m-2" (the Etminan et al. 2016 formula).
- **Smith et al. 2018** [`smith2018` to add], "Understanding Rapid Adjustments to Diverse
  Forcing Agents", GRL 45, 12023-12031, doi:10.1029/2018GL079826 (open access,
  https://pmc.ncbi.nlm.nih.gov/articles/PMC6334512/, read through a page summary tool on
  2026-10-26): "The rapid adjustments to 2xCO2 forcing are positive overall and constitute
  30% of the ERF"; "the convention in this paper is to report IRF at the TOA". Per a search
  summary (not checked): for CO2 the tropospheric adjustments roughly cancel, so the
  effective forcing matches the stratosphere-adjusted one.
- So (worked out here): with the stratosphere cooling, a GCM's instantaneous TOA forcing is
  about 70% of the adjusted one; the PyRADS column's is 80% (3.05 against Etminan's 3.82 on
  the observed profile). An isothermal stratosphere has no warm upper layer to emit more
  as CO2 rises, so its instantaneous forcing is larger.
- **Used (user's choice, 2026-10-26):** Tstrat - k log2(C/C0) with k = 2.70 K per
  doubling, fitted here so the table matches Etminan et al. 2016 over 180-2000 ppm
  (`tools/olr_pyrads/co2_forcing_compare.py`); the cooling then gives 22.3% of the
  doubling forcing (GCMs: 30%, above).
- Found, not read: Mitevski, Polvani et al. 2025, J. Climate (state dependence of CO2
  forcing; per a search summary, its rise with CO2 is put down to stratospheric cooling
  at 10 hPa), https://www.columbia.edu/~lmp/paps/mitevski+polvani+etal-JCLIM-2025.pdf.

## Session 14 (2026-10-26): where the high-latitude albedo gap sits

### Donohoe and Battisti 2011 [`donohoe2011`], section 2 and Fig. 3, read for the split by latitude
Read in the same revised manuscript (12 November 2010), downloaded again to
(a local copy, not public) (59 pages). Data behind the split: ERBE top-of-atmosphere
shortwave as corrected by Fasullo and Trenberth 2008a, CERES "AVG" surface shortwave
(their sect. 1a). Annual-mean, solar-weighted partition, eqs. 7-9: α_P,ATMOS = R,
α_P,SURF = α(1 - R - A)²/(1 - Rα). Used only to diagnose the gap, not in the code.
- Sect. 2: "Significant meridional gradients in surface albedo are constrained to be at
  the transition to the cryospheric regions (around 70˚ in each hemisphere) whereas the
  meridional gradients in planetary albedo are spread more evenly across the storm track
  regions (from 30˚ to 60˚)"; "αP,ATMOS is largest in the storm track regions and Arctic
  where clouds are prevalent"; the attenuation of the surface albedo is "80-85% in the
  storm tracks" and 60% in the dry subtropics.
- Fig. 3a, read by eye (about ±2 points), total / ATMOS / SURF, %: 55 S 46 / 46 / 1.5,
  45 S 42 / 41 / 1.5, 65 S 52 / 44 / 8, 45 N 37 / 33 / 3.5, 55 N 41 / 37 / 4,
  65 N 47 / 41 / 6.5, 75 N 58 / 46 / 11, 85 S 69 / 40 / 29; all 18 zones in
  `tools/zonal_albedo_split.mjs`. Fig. 3b: zonal surface albedo about 7% from 60 S to
  40 S, rising steeply only poleward of 60 S and of 60 N.

## Session 17 (2026-11-15): sources for clouds by latitude (`TODO.md` §NEXT 5.1)

The search for a cloud source and for a rule that makes storm-track cloud from the model's own
state. Nothing here is used in the code yet; the choice between the options waits for the user.
PDFs and data files sit outside the repo in (a local copy, not public) (one folder each, named below).
Quotes are verbatim; "by eye" means read off a figure.

### A rule from the model's own state: none found with every number sourced
- **Hadas, Datseris, Blanco, Bony, Caballero, Stevens and Kaspi 2023** [`hadas2023`], "The role of
  baroclinic activity in controlling Earth's albedo in the present and future climates", PNAS
  120(5), e2208778120, doi:10.1073/pnas.2208778120, PMC9945990. Licence CC BY-NC-ND 4.0 (CrossRef
  and the XML), so only short quotes here, never the PDF. Read in full, main text (Europe PMC XML)
  and SI Appendix (a local copy, not public).
  - Storm activity is measured from sea-level pressure (ERA-5), not from wind or heat flux:
    "E=SLP′2¯" (hPa², high-pass above zonal wavenumber 5, Fig. 1) and the depth in hPa of each
    tracked cyclone (anomalies "deeper than 8 hPa", over "30°"). Cloud albedo from CERES SYN1deg-day
    v4a, "2001 and 2019", by Donohoe and Battisti's method.
  - Map against map: "the spatial correlation between the climatology of cloud-albedo and
    baroclinic activity over the midlatitudes (latitudes 30° to 60° in both hemispheres) is 0.86".
    A correlation only; no slope is given anywhere in the paper or the SI.
  - Per storm, cyclones: sigmoid a / (1 + exp[-b (s + c)]), "the relation saturates with strength"
    (abstract). SI Table S1: a = 0.28, b = 0.10, c = -3.0 (units, uncertainties and goodness of fit
    not stated; the row matches Fig. 3A by eye if s is in hPa). Composite box of 3200 km by 2500 km
    around the storm centre at its strongest time, not a zonal mean. Fig. 3A flattens at about
    0.275 to 0.28 from about 40 hPa (by eye).
  - **Anticyclone row (0.065, 0.93) does not reproduce Fig. 3B as printed** (it gives 4.7 at 5 hPa
    in hPa units); unusable without asking the authors.
  - **No link to temperature gradient or heat transport.** The introduction asks "whether the
    large-scale circulation (for instance, as measured by pole-to-equator temperature gradients)
    alone might inform estimates of the distribution of clouds"; no equation, figure or fit
    answers it. The paper never states a "maximum cloud albedo"; the 0.3 quoted in the 2026
    preprint below is a rounding of 0.28 (fit) and the map's about 0.3 near 60 S.
  - The two hemispheres at equal strength are alike: "differences are small compared to the changes
    in cloud-albedo as a function of the surface pressure anomaly (about 25% vs. 4%)". The SH is
    brighter because its storms are more numerous and stronger (cyclones, average "20 hPa" NH,
    "25 hPa" SH). Land against ocean: only qualitative ("over the continents, storm activity is
    suppressed").
- **Hadas 2026 preprint** [`hadas2026`], "Midlatitude cloud radiative effects reinforce storm tracks
  on seasonal timescales", arXiv:2607.02213v3, 9 Nov 2026 ((a local copy, not public);
  author line as extracted: Or Hadas, Weizmann Institute; a preprint, no sign of review in the
  text; arXiv licence not checked). Read in full. Section "simple theoretical model": heat transport
  by storms Fe = kappa dT/dy with kappa = 1.5e7 m²/s, "set by a dimensional closure"; cloud albedo
  at 60 degrees = alpha_c tanh(gamma_c Fe / 2), alpha_c about 0.3 "estimated ... [Hadas et al.
  2023]", gamma_c = 0.05 s m⁻¹ K⁻¹ "set by default" (**a default, not a measurement**); heat
  capacities Ca = 1e7 and Co = 1e8 J/m²/K; the model is a two-box seasonal one for 30 to 60 degrees
  with no ocean transport. It is the only source found that couples storm cloud to a heat flux a
  diffusive model has, but its coupling strength is unmeasured.
- Abstract only, not read (Wiley and AMS refuse scripts; CrossRef abstracts on 2026-11-15):
  - **Jentsch 1991** [`jentsch1991`], "An energy balance climate model with hydrological cycle: 1.
    Model description and sensitivity to internal parameters", JGR 96(D9), 17169-17179,
    doi:10.1029/91JD01478 (Wiley). The closest published relative of option (b): an energy balance
    model in latitude whose clouds come from a predicted humidity, with a high-latitude zone starting
    where "the meridional temperature gradient and critical gradient for baroclinic instability"
    meet (about 30°), "coefficients ... modelled in terms of temperature gradients", free parameters
    "determined by optimization methods". It needs humidity as a new state variable and the
    abstract does not give the cloud rule. **To read with university access.**
  - **Paltridge 1975** [`paltridge1975`], "Global dynamics and climate - a system of minimum entropy
    exchange", QJRMS 101, 475-484, doi:10.1256/smsqj.42905: title only; CrossRef has no abstract and
    the paper was not read, so what it gives for clouds is not known here.
  - **Tselioudis and Rossow 2006**, "Climate feedback implied by observed radiation and
    precipitation changes with midlatitude storm strength and frequency", GRL 33,
    doi:10.1029/2005GL024513: "Current climate observations are used to quantify the relationships
    between midlatitude storm strength and frequency and radiation and precipitation properties".
    The abstract gives only the climate-change answers (shortwave cooling 0 to 3.5 W/m²); the
    relations themselves are in the paper, not read.
  - **McCoy et al. 2019**, "Cloud feedbacks in extratropical cyclones: insight from long-term
    satellite data and high-resolution global simulations", ACP 19, 1147-1172,
    doi:10.5194/acp-19-1147-2019, CC BY 4.0: cyclone liquid water path follows the moisture flux
    along the warm conveyor belt. Needs moisture, which the model does not have. Open access, not
    read.
  - **Grise and Medeiros 2016**, J. Climate 29, 9005-9025, doi:10.1175/JCLI-D-16-0295.1 and
    **Blanco, Caballero, Datseris and Stevens 2023**, "A cloud-controlling factor perspective on the
    hemispheric asymmetry of extratropical cloud albedo", J. Climate 36, 1793-1804,
    doi:10.1175/JCLI-D-22-0410.1 (AMS): clouds against jet shifts and against cloud-controlling
    factors, in GCM and reanalysis fields; nothing an energy balance model holds. Not read.
  - **Mbengue and Schneider 2018**, "Linking Hadley Circulation and Storm Tracks in a Conceptual Model
    of the Atmospheric Energy Balance" (journal not checked; found only through a web search summary,
    not read): a one-layer energy balance model that puts the storm track at the latitude of the
    largest temperature gradient, with eddy heat flux scaling as the fifth power of the gradient
    (per that summary); no clouds mentioned. Shaw et al. 2016, "Storm track processes and the
    opposing influences of ..." (title cut off in the search result), listed, not read.

### Earth's cloud by latitude, measured (for option (a): the Earth preset carries it)
- **Datseris and Stevens 2021** [`datseris2021`], "Earth's albedo and its symmetry", AGU Advances 2,
  e2021AV000440, doi:10.1029/2021AV000440, Creative Commons Attribution-NonCommercial (the
  article's own text, version not stated there). Twenty years of
  CERES EBAF; cloud albedo C defined two ways (eq. 3, an effective albedo not conflated with the
  surface; eq. 4, the Lacis and Hansen 1974 form times cloud fraction, with g chosen to match).
  Read as extracted text (a local copy, not public); sections 4.1, 4.2 and 5. Section 5: "the global
  tropics (equatorward of 30°) as surprisingly transparent, with a zonally and temporally averaged
  value of C of 0.12 varying little with latitude. The extra-tropics are nearly twice as cloudy,
  the SH (0.24) substantially more so than the NH (0.20)"; "land is less cloudy than the ocean
  (0.15 vs. 0.17)"; the cloud fraction f "overestimates the impact of clouds in the deep
  tropics". Zonal curve only as Fig. 6 (not tabulated). Different quantity from the model's cloud
  fraction: C is an effective albedo, so using it means changing what the model's cloud term holds.
- **Hahn and Warren 2007, NDP-026E** [`hahn2007`], "A Gridded Climatology of Clouds over Land
  (1971-1996) and Ocean (1954-2008) from Surface Observations Worldwide", CDIAC / ORNL,
  doi:10.3334/CDIAC/cli.ndp026e. **Licence: CC BY 4.0** (ESS-DIVE metadata, "This work is licensed
  under the Creative Commons Attribution 4.0 International License"). Visual cloud reports from
  ships and land stations, 5 x 5 degree boxes; atlas site https://atmos.uw.edu/CloudMap/
  (Eastman, Warren and Hahn; July 2014), text files of every map downloaded to
  (a local copy, not public) (annual total cloud cover "Average Cloud Amount (%)",
  zonal averages by 5 degree zone, ocean 1954-1997 and land 1971-1996, day and night averaged;
  fraction of ocean by zone). Zonal averages, %, ocean / land / ocean's share of the zone, from
  those files: 62.5 S 89.8 / 79.5 / 100; 52.5 S 84.6 / 68.6 / 98; 42.5 S 77.0 / 56.4 / 96;
  7.5 S 59.8 / 60.9 / 76; 2.5 N 63.0 / 68.5 / 78; 22.5 N 55.9 / 35.4 / 64; 42.5 N 75.2 / 52.6 / 50;
  52.5 N 82.1 / 64.0 / 39; 62.5 N 79.4 / 67.7 / 28. Global: 68.7 (ocean), 54.2 (land). From
  surface observers, so a different quantity from satellite cloud (my reading: an observer sees the
  whole sky from below; the atlas's own text says the zonal averages weight boxes by land or ocean
  fraction, and the land ones fill a few empty desert and Antarctic boxes by interpolation). It shows the
  storm-track maximum near 60 S (89.8% over ocean) and the ocean-land difference at one
  latitude, the second thing the user asked for after the clouds (`TODO.md` §NEXT 5.2).
- **Sanromá and Pallé 2012** [`sanroma2012`], "Reconstructing the photometric light curves of Earth
  as a planet along its history", ApJ 744, 188, doi:10.1088/0004-637X/744/2/188, arXiv:1110.1340v2
  ((a local copy, not public); arXiv licence not checked; CrossRef dates it 2011 online,
  volume 744 is January 2012). ISCCP D2 monthly cloud fraction, "1984-2006", 2.5 degree cells, cloud
  fraction by latitude for each of four surface types (ice, water, vegetation, desert) as
  Fig. 2 (a figure, no table). In the text: desert cloudiness "33% for the former range [0-30] and
  55% for the last one [30-90]". The way for option (a) to carry cloud by surface type and
  latitude at once, so it also serves the deserts item. Figure values would be read by eye.
- **Vladilo et al. 2013** [`vladilo2013`], ApJ 767, 65, doi:10.1088/0004-637X/767/1/65,
  arXiv:1302.4566, and **2015** [`vladilo2015`], "Modeling the surface temperature of Earth-like
  planets", ApJ 804, 50, doi:10.1088/0004-637X/804/1/50, arXiv:1504.07474 (ESTM, a latitude-season
  energy balance model; read for its cloud sections only, (a local copy, not public),
  `dl_vladilo2015/`). A published energy balance model that sets cloud cover by surface type:
  2013 sect. A.6, from Sanromá and Pallé: "we adopt fcw = 0.67, fcl = 0.50 and fci = 0.50 for
  clouds over water, continents, and ices", global "0.612" against "0.603" from ERA-Interim
  1979-2010, "The value for the water was slightly adjusted to improve the agreement of our model
  with the experimental albedo-latitude profiles" (a tuned number); 2015 sect. 2.3: "0.70 and
  0.60 for the cloud coverage over oceans and lands", reference Earth global 0.67 (the appendix
  table's cloud rows, as extracted, do not match this text, so they were not used; not rechecked on
  the page). Each is one number per surface type for the whole globe, so neither makes storm tracks.
- **ISCCP H-series** [`isccp_h`] (Rossow et al., NOAA NCEI Climate Data Record, doi:10.7289/V5QZ281S;
  paper: ESSD 10, 583-593, doi:10.5194/essd-10-583-2018, "The International Satellite Cloud
  Climatology Project H-Series climate data record product", first authors not copied, CC BY per a
  search summary and not checked): monthly 1 degree files for July 1983 to June
  2017 at https://www.ncei.noaa.gov/data/international-satellite-cloud-climate-project-isccp-h-series-data/access/isccp-basic/hgm/
  (408 files of about 4.3 MB each). **Licence not resolved:** the NCEI product page asks for the
  citation above and carries a disclaimer, no licence text; the NCEI metadata page answered
  HTTP 503 and then no connection on 2026-11-15. Not downloaded. A zonal mean would have to be
  derived from the monthly files; only the derived 36 numbers would ever enter the repo, and
  only after the licence is read. Rossow and Schiffer 1999 (`rossow1999`) is still unread.
- **Stubenrauch et al. 2013** [`stubenrauch2013`], "Assessment of Global Cloud Datasets from
  Satellites: Project and Database Initiated by the GEWEX Radiation Panel", BAMS 94(7), 1031-1049,
  doi:10.1175/BAMS-D-12-00117.1 (AMS): abstract only ("Clouds cover about 70% of Earth's
  surface"); whether it tabulates zonal cloud amounts is not known. Not read (AMS).
- Not found: a table of annual zonal cloud fraction from CERES or MODIS. Two web searches returned
  only Minnis et al. 2008 (GRL, global means 0.61 to 0.69 for CERES-MODIS against GLAS) and a
  CALIPSO and CloudSat zonal-profile preprint (ESSD 2023-265); neither read.

## Session 18 (2026-12-05): the cloud data for the Earth preset (`SCOPE.md` §Amendments 2026-12-05)

### ISCCP H-series: licence resolved, downloaded
- **Terms** (NCEI landing page, reached through doi:10.7289/V5QZ281S, record
  gov.noaa.ncdc:C00956, read 2026-12-05): "Use Constraints: Cite as: Rossow, W.B.; Walker, A.;
  Golea, V.; Knapp, K. R.; Young, A.; Inamdar A.; Hankins, B.; and NOAA's Climate Data Record
  Program (2016): International Satellite Cloud Climatology Project Climate Data Record, H-Series
  [indicate subset used]". The Access Constraints field holds only NOAA's distribution and use
  liability disclaimers. So: free to use with that citation; no licence text beyond it. Derived
  numbers may enter the repo with the citation; the monthly files stay outside it.
- The same page warns: partly cloudy pixels are often "treated as fully cloudy in ISCCP data,
  complicating comparisons with models" (use limitations in the Algorithm Theoretical Basis
  Document, not read).
- **Downloaded 2026-12-16** (204 files of 2000-2016, 840 MB, (a local copy, not public)). Before that: a first download (2000-01 onward) was stopped at the user's request
  and its files deleted by my faulty size check (`DIARY.md` 2026-12-05). For later:
  `bash tools/fetch_isccp_h.sh` fetches the 204 HGM files of 2000-2016 (the preset's period;
  about 0.9 GB, about 4.3 MB each) from the `hgm/` folder above into (a local copy, not public).
  The record runs from 1983-07 to 2017-06 (408 files).

### CERES EBAF: no route without a login (2026-12-05; OVERTURNED 2026-12-16, see session 19)
- The CERES order tool (https://ceres-tool.larc.nasa.gov/ord-tool/jsp/EBAF421Selection.jsp, EBAF
  Ed4.2.1) has a login gate. The ASDC data pool (asdc.larc.nasa.gov/data/CERES/EBAF/) now
  redirects to the Earthdata catalogue (login). The NASA catalogue says the EBAF data are "openly
  shared, without restriction, in accordance with the EOSDIS Data Use and Citation Guidance"
  (search summary of the Edition 4.1 entry, not read on the page).
- Mirrors: the HDF Group's Hyrax server (eosdap.hdfgroup.org) holds only EBAF-TOA Terra Edition 1A
  (2000-03 to 2005-10); the Edition 4.0 file a search pointed to is gone. Universität Hamburg's
  ICDC holds Ed4.2 (2000-03 to 2025-12, also zonal means) but marks it "RESTRICTED", for its own
  network or a customer account. obs4MIPs: the old ESGF search addresses (ORNL, CEDA, DKRZ)
  answered with a web page or 404; not pursued.
- Decided: CERES later, as a check of the top-of-atmosphere fluxes, once the user has a login.

### Observed temperatures for 2000-2016 (check 3's new targets): search started, nothing chosen
- **Berkeley Earth** gridded temperature (https://berkeleyearth.org/data/, read 2026-12-05):
  "In general, Berkeley Earth's data is licensed under Creative Commons BY-NC 4.0 International
  for non-commercial use only." (**CC BY-NC 4.0, not CC BY**: I told the user CC BY before reading
  the page; corrected the same day.) Files include
  `https://storage.googleapis.com/berkeley-earth-temperature-hr/global/gridded/Global_TAVG_Gridded_5deg.nc`
  and `..._1deg.nc` (sizes not checked, not downloaded). This project is non-commercial, so derived
  numbers with attribution would fit; whether these files hold absolute temperatures (a climatology
  plus anomalies) is not checked.
- Other candidates, not checked: ERA5 (Copernicus, needs a CDS login), NCEP/NCAR reanalysis 2 m
  monthly means (NOAA PSL, open), HadCRUT5 anomalies with the CRU absolute climatology (Jones et al.
  1999).

## Values seen in reference code (2026-10-21). Not usable yet

These are the values the two codes use. A value in someone's code is not a source:
each one needs its literature source before it enters our model.

| quantity | GREB (`greb.model.f90`, line) | climlab (`ebm.py` defaults) |
|---|---|---|
| outgoing heat | Stefan–Boltzmann with a CO2, water vapour and cloud emissivity fit (lines 384-398) | linear, A + B·T, A = 210 W/m², B = 2 W/m²/°C |
| heat spreading | κ = 8e5 m²/s (line 88) | D = 0.555 W/m²/°C |
| ice-free albedo | surface 0.1, clouds 0.35 (lines 81-82) | 0.3 + 0.078·P2(sin lat) |
| ice albedo | surface 0.1 + 0.25 (line 80) | 0.62 |
| freezing threshold | ramp: land -10 to 0 °C, ocean -7 to -1.7 °C (lines 83-86) | step at -10 °C |
| heat capacity | ocean 50 m of water, land 2 m of rock with cp = water's / 4.5 (lines 65-77) | 10 m of water everywhere |

## Literature pointers (not yet read)

- Dommenget and Flöter 2011 [`dommenget2011`], Climate Dynamics: GREB.
- Budyko 1969; Sellers 1969: the classic energy balance models with ice-albedo feedback.
- North 1975 and later work on diffusive energy balance models.
- Watson and Lovelock 1983: Daisyworld.
- Shindell and Faluvegi 2009, Nature Geoscience: climate response to regional forcing.
- Paradise et al. 2022, MNRAS: ExoPlaSim.
- SimEarth (Maxis, 1990): the spirit of the game side. A game, not a source of numbers.
- Simpson–Nakajima limit: found, Goldblatt et al. 2013 (see above).
- Koll and Cronin 2018 [`koll2018`], PNAS, doi:10.1073/pnas.1809868115: Earth's outgoing heat is
  close to linear in surface temperature over about 60 K or more (abstract, via search;
  the full text gave 403). Read since: session 3 and session 7 sections.
- Kopparapu et al. 2013 [`kopparapu2013`], ApJ 765, 131: habitable zone edges as stellar flux. Not used
  for now; the runaway event is based on the Goldblatt limit instead.

## Page settings that are not physics (2026-10-21)

These are choices for the page, not claims about any planet; the events keep the model
inside its valid range whatever the sliders say.
- Slider extents: star brightness 0.5-1.5 × Sun, distance 0.7-1.6 AU, tilt 0-90°,
  clouds 0-100% of today's. Steps of 1 month or 1 year.
- New planet: ocean everywhere at 14.9 °C (`T_EARTH_OBSERVED`, North et al. 1981 Table I).
- Ice brush: sets the pixel to -16.64 °C, where the Spiegel et al. 2008 ramp gives 99%
  ice (`iceTemperature(0.99)`); the surface underneath does not change.
- Colours: surface types in natural colours; temperature on a diverging blue-grey-red
  scale, -60 to 40 °C, grey at 0 °C, from the dataviz skill's reference tokens with a
  red arm matched to the blue steps in OKLab lightness.
- CO2 slider (2026-10-22): the full valid range of Etminan et al. 2016, 180-2000 ppm, on
  a log scale (equal steps are about equal forcing steps). It starts at C0 = 322.5 ppm
  (user, 2026-10-22), with marks and buttons for C0 and today's 427.4 ppm.
- Star slider step 0.001 × Sun (2026-10-31, was 0.01): the Earth's freezing edge lies between
  0.9365 and 0.937, so the slider must be able to find it.

### The challenges (session 15, 2026-10-31; `src/challenges.js`)

Game settings, not claims about any planet. No answer is stored: wins and answers come from the
model at run time. Chosen so that each goal is reachable and has an edge worth finding, checked
in check 13 of `tests/run-checks.mjs`; the measurements are in `DIARY.md` 2026-10-31.
- Starting planets: Earth preset at 1.00 × Sun (settled); Earth preset frozen (every pixel at the
  ice brush temperature, settled); ocean at 0.90 × Sun from 14.9 °C (not settled: it has to
  start freezing), in steps of a month; ocean at 0.95 × Sun (settled); ocean at 1.00 × Sun
  (settled); ocean at 0.92 × Sun, tilt 60° (settled). All at CO2 322.5 ppm and Earth's clouds.
- Goal lines: frozen over at 99% ice (the value the ice brush already uses); back from the
  snowball at under 20% ice, within 0.5 points of today's sunlight; rescued at under 90% ice; a
  belt at 10% or more ice within 5° of the equator and 1% or less beyond 80°.
- Settled: heat in and out within 0.001 W/m² for 10 years at unchanged inputs. Hardly changing:
  within 0.05 W/m² for 30 years. Game lines chosen from `learnings/a-calm-planet-can-still-tip.md`,
  not physics.
- The search: 50-year steps until no pixel moves by 2e-4 °C, at most 200 steps; a planet still moving
  then is judged by its imbalance, growing or shrinking.

## Code libraries

| library | version | CDN URL | licence |
|---|---|---|---|

## Missing (no source found yet)

- How long tropospheric aerosols stay in the air (the docs say "short-lived"; a source
  is needed before any number is used).
- **Surface albedo by type:** CERES-SARB, agreed (see above). Still to read:
  Briegleb et al. 1986, the primary source behind it (paywalled). Other candidates if
  needed: Hummel and Reck 1979, J. Appl. Meteorol. 18, 239-253 (paywalled); Zhang et
  al. 2010, IEEE JSTARS 3(3); the MODIS albedo look-up maps 2001-2011 (USDA Ag Data
  Commons).
- **Which sun angle and water vapour** turn the CERES-SARB spectra into one broadband
  value per type: decided 2026-10-21 (see the CERES-SARB entry above). A sourced
  precipitable water value would replace the 2.7 cm table node if one is ever wanted.
- **Smooth albedo at the ice edge:** filled 2026-10-21 by Spiegel et al. 2008 (above).
  Kept as pointers: Eisenman and Wettlaufer 2009 [`eisenman2009`], PNAS 106, 28-32,
  doi:10.1073/pnas.0806887106, open at PMC2629232. The formula is an image there and
  the values are in SI Table S1: not read yet. Cahalan and North 1979 (AMS, paywalled).
- **The CO2 level C0 that North's A belongs to:** filled 2026-10-22, C0 = 322.5 ppm
  (session 4 section above).
- **A global cloud fraction**, only if the cloud slider should go above today's clouds.
  Found 2026-10-21: 68.6% (ISCCP, Rossow and Schiffer 1999 [`rossow1999`], via Cronin
  2014, above).
- Paywalled here, to get later with university access (logged in `TODO.md` §LATER):
  Berger 1978 (J. Atmos. Sci. 35, 2362-2367), Hummel and Reck 1979, Dommenget and
  Flöter 2011 (Clim. Dyn. 37, 2143-2165, doi:10.1007/s00382-011-1026-0), Cahalan and
  North 1979, Hartmann 1994 section 2.7, Briegleb et al. 1986. (North and Coakley 1979
  came from the user on 2026-10-22; session 4 section above.)
- **Why Earth's high latitudes are brighter than the model** (2026-10-23): a source for
  cloud amount by latitude (ISCCP, Rossow and Schiffer 1999 [`rossow1999`], is a
  candidate, not read for this) and one for the extent of winter sea ice and seasonal
  snow. Candidates found 2026-10-23, not read: session 7 section. Session 14: at 45 to
  65° the gap is storm-track cloud (session 14 section); a cloud source is needed only
  when the fix is built (`TODO.md` §LATER). **Session 17:** candidates found and read, a licence
  for the surface-observer atlas (CC BY 4.0) but not yet for ISCCP-H, and no fully sourced rule from
  the model's own state (session 17 section above).

## Session 19 (2026-12-16): ISCCP-H, read from the files themselves
- **Licence, in every file's own attributes:** "license = No constraints on data access or use." The
  files ask for the dataset citation (session 18 section) and for Rossow and Schiffer 1999.
- **Used** (`tools/isccp_h_clouds.py`): `cldamt_types` and `tau_types` (18 daytime types by cloud top
  pressure, depth and phase), `cldamt_irtypes` (high: 10 to 440 hPa, day and night), `eqland`.
  Missing values: +32767 in amounts, -32767 in depths and pressures (the second is not declared as a
  fill value, so a plain reader turns it into a depth of -102.67).
- **CO2 2000-2016: 386.16 ppm**, mean of the 17 annual means of NOAA GML's Mauna Loa monthly file
  (a local copy, not public).

### CERES EBAF Edition 4.2.1, open (2026-12-16)
- **Where:** obs4MIPs, source_id CERES-EBAF-4-2-1, version v20260220, found through
  `https://esgf-node.ornl.gov/esgf-1-5-bridge/?project=obs4MIPs&type=File&source_id=CERES-EBAF-4-2-1&format=application%2Fsolr%2Bjson`,
  files under `https://esgf-node.ornl.gov/thredds/fileServer/user_pub_work/obs4MIPs/NASA-LaRC/CERES-EBAF-4-2-1/`.
  Monthly, 1°, 2000-03 to 2025-09; doi 10.5067/TERRA-AQUA-NOAA20/CERES/EBAF_L3B004.2.1. Downloaded: rsdt, rsut,
  rsutcs, rlut, rlutcs, rsds, rsus, rsdscs, rsuscs. It has fluxes only, no cloud fraction or depth.
- **Licence, in the files:** "licensed under a Creative Commons Attribution 4.0 International License"; "Use
  of the data must be acknowledged following guidelines found at https://ceres.larc.nasa.gov/".
- Caution: whether its clear sky (rlutcs, rsutcs) is "cloud-free areas" or "the whole region with clouds
  removed" is not said in the files; not checked further. The surface fluxes are computed, not measured.

### Observed temperatures 2000-2016: HadCRUT5 + CRU absolute (2026-12-16), chosen
- **CRU absolute 1961-1990** (`absolute_v5.nc`, Jones et al. 1999, doi:10.1029/1999RG900002) and **HadCRUT5
  5.0.2.0 analysis** (Morice et al. 2021, doi:10.1029/2019JD032361). Both **Open Government Licence v3**. Required
  words: "HadCRUT.5.0.2.0 data were obtained from http://www.metoffice.gov.uk/hadobs/hadcrut5 on 2026-12-16 and
  are © British Crown Copyright, Met Office 2021, provided under an Open Government License"; CRU asks for
  "Climatic Research Unit (University of East Anglia) and Met Office". Files: (a local copy, not public).
- Air at 2 m over land, sea water over ocean. Jones and Harpham 2013 (search summary, not read) found the
  1999 absolute values about 0.3 °C cooler than a reanalysis.
- Preferred to Berkeley Earth because its licence also allows a public or commercial page.

## Session 20 (2026-12-17): humidity by latitude and height (`TODO.md` §NEXT 5.1 step 6 (i))
Search route: the ESGF bridge of session 19 with `type=Dataset&variable_id=hur` (also `hus`, `hurs`, `prw`).
Every licence below was read in the file's own attributes (OPeNDAP `.das`), unless marked.

- **ISCCP-H, the full HGM files** [`isccp_h`] (not the "ISCCP-Basic" subset downloaded in session 19), at
  https://www.ncei.noaa.gov/data/international-satellite-cloud-climate-project-isccp-h-series-data/access/isccp/hgm/,
  about 11.3 MB a month (204 files of 2000-2016: about 2.3 GB). They carry `rh_profile` and `temp_profile` at 16
  levels (900, 800, 740, 680, 620, 560, 500, 440, 380, 320, 260, 200, 150, 100, 50, 10 hPa), `rh_nearsurf`,
  `airtemp` (2 m), `psurf`, `ptrop`, `ttrop`, `ozone`, on the 41252-cell equal-area grid, stored as counts
  0-254 (255 = missing) read through the table `humtab` (0.1 to 150; its units say "cm", the values are
  percent). Licence in the file: "No constraints on data access or use." One file read (2005-07,
  (a local copy, not public)). Values above 100 appear at 100-200 hPa in the deep tropics (why: not checked).
- **Young et al. 2018** [`young2018`], ESSD 10, 583-593, doi:10.5194/essd-10-583-2018, "The International
  Satellite Cloud Climatology Project H-Series climate data record product" (Young, Knapp, Inamdar, Hankins,
  Rossow). **CC BY 4.0, read on page 1** (settles "CC BY per a search summary and not checked", session 17).
  Table 1: the H-series atmospheric profiles are "nnHIRS", "Neural network analysis of High-resolution Infrared
  Radiometer Sounder (HIRS) satellite homogenized data. Data are reported at 16 vertical levels", 3-hourly, 1°
  equal-area, reference Shi et al. (2016). PDF: (a local copy, not public).
- **Shi et al. 2016** [`shi2016`], Remote Sensing 8, 280, doi:10.3390/rs8040280, "Algorithm Development of
  Temperature and Humidity Profile Retrievals for Long-Term HIRS Observations". **CC BY 4.0** (read). A neural
  network trained on 6891 clear-sky ECMWF analysis profiles run through RTTOV, then calibrated with RS92
  radiosondes (troposphere) and GPS radio occultation (stratosphere): "the mean biases are within ±0.3 °C for
  temperature and within ±0.2 g/kg for specific humidity at standard pressure levels, globally". HIRS sees
  only clear sky; retrievals are made on pixels kept by a two-tier cloud screen (ISCCP-like, then AVHRR). How
  ISCCP-H fills cloudy cells is not said in these two papers (not checked). PDF: (a local copy, not public).
- **AIRS obs4MIPs v2.1** [`airs_obs4mips_v21`] (NASA-JPL, source_id AIRS-2-1, v20201110): `hur` and `ta`,
  monthly, 1°, 2002-09 to 2016-09 (169 months), 17 levels; in July 2005 the humidity has values from 1000 up to
  300 hPa only. Title in the file: "Monthly Means of the Aqua AIRS v6 Data with Sampling Bias Corrected";
  instruments AIRS and AMSU-A; method in Tian and Hearty 2020, Earth Space Sci. 7, doi:10.1029/2020EA001438
  (not read). **Licence: CC BY-SA 4.0** (share-alike), "Use of the data must be acknowledged following
  guidelines found at https://airs.jpl.nasa.gov". File `hur_mon_AIRS-2-1_BE_gn_200209-201609.nc`, 744,689,868
  bytes, SHA-256 1f709693ec6e91e7fffee06e9e9c911151656c260a8f60b63c4e4b6fb7a51b71 (not downloaded; July 2005
  read through OPeNDAP, not kept). Also `hurNobs`, `hurStderr`, and a technical note at
  `esgf-data1.llnl.gov/.../TechNote_hur_AIRS_V2.1_2020_08_20.pdf` (not fetched).
- AIRS-2-0 `hur` (v20180307; its file covers 2002-09 to 2011-05; without the sampling correction), AIRS-1-0 `hus`
  (2002-09 to 2011-05), AIRX3STM-006 (NASA-GSFC, AIRS Level 3 v6 per year, day and night nodes with counts and
  spreads): licences not read.
- **ERA5 in obs4MIPs** (ECMWF, reanalysis, doi:10.1002/qj.3803): `hus` monthly 1979-2022, 44 files, 23.5 GB,
  "25 km"; `ta` too (v20250220); no `hur`. Licence attribute: "License to use Copernicus products available
  https://cds.climate.copernicus.eu/datasets/reanalysis-era5-single-levels-monthly-means?tab=overview" (that page
  not read).
- **MERRA-2 in obs4MIPs** (NASA-GMAO, processed by NASA-GISS): `hus` monthly from 1980. Licence attribute: "Data in
  this file processed for obs4MIPs by NASA-GISS and is for research purposes only." Not usable for a public page.
- Aura MLS v04-2 `hus` (2004-08 to 2010-12, 500 km, upper troposphere and above): licence not read (no answer).
- **RSS PRW v07r02** (Remote Sensing Systems, 1988-2022): water vapour of the whole column over ocean, no
  heights. **CC BY 4.0**, "Use of the data must be acknowledged following guidelines found at https://remss.com/".
  A possible check of the column total.
- ARMBE `hurs` (one site, the US ARM SGP): not useful here.
- **Used, 2026-12-17:** the user chose ISCCP-H's own profiles (above). All 204 full HGM files of 2000-2016 are in
  (a local copy, not public) (`bash tools/fetch_isccp_h_full.sh`, 2.2 GB); the derived means per 5° row,
  ocean and land, are `tools/isccp_h_humidity.json` (`tools/isccp_h_humidity.py`), cited as [`isccp_h`] with
  Young et al. 2018 and Shi et al. 2016 for the profiles.

## Session 21 (2026-12-19): licence check before publishing (`TODO.md` §NEXT 6)
What the page and its checks include (`index.html`, `src/`, `tests/run-checks.mjs`), and on what terms.
The user chose MIT for the code and CC BY 4.0 for the texts (session 21, `SCOPE.md` §Amendments).
- **Nothing is loaded from outside:** `index.html` loads only the four `src/` files; no external script,
  font or image (grep of `src=`/`href=`, 2026-12-19). The checks import only `src/`.
- **Own code** (`index.html`, `src/physics.js`, `src/challenges.js`, `tests/run-checks.mjs`, the generators
  of `src/earth.js` and `src/olr_table.js`): the user's, so MIT applies.
- **`src/earth.js`**, from the CERES 10-minute IGBP map: "Usage Restrictions: None" (NCAR Climate Data
  Guide, checked 2026-10-22, Datasets table). Credit NASA Langley CERES. Clear.
- **`src/olr_table.js`**, numbers computed with PyRADS (MIT, Datasets/code table) from HITRAN 2016 lines and
  the MT_CKD 3.2 continuum. Only computed results are published, neither line data nor code.
  - HITRAN, "Citation Policy" (https://hitran.org/citepolicy/, read 2026-12-19): "Required Citation. Please
    cite the article describing the database edition that you are using." No restriction on publishing
    results is stated there. The edition used is HITRAN2016 (Gordon et al. 2017): its reference is to be
    added to `literature/references.bib` and verified against its DOI page before publishing.
  - MT_CKD, HITRAN's page (https://hitran.org/mtckd/, read 2026-12-19), section "License": "Copyright ©,
    Atmospheric and Environmental Research, Inc., 2022." and no terms; enquiries to AER. The GitHub repo
    AER-RC/MT_CKD has no LICENSE file (GitHub API: no licence, 2026-12-19). Not redistributed here; cite
    Mlawer et al. 2012, Phil. Trans. R. Soc. A 370 (the page's reference [1]).
- **The albedo table in `src/physics.js`**: broadband values worked out here from the CERES-SARB surface
  properties (NASA Langley) as tabulated in the Fu-Liou code; the source file is never copied. Only derived
  numbers are published, with the chain of sources above (§Surface albedo by type). Low risk; credit
  CERES-SARB, Briegleb et al. 1986 and the Fortran adaptation by K. Markowicz.
- **Constants from papers and agencies** (North et al. 1981, Wild et al. 2019, Etminan et al. 2016, Spiegel
  et al. 2008, Cronin 2014, Rossow and Schiffer 1999, Span and Wagner 1996, NASA NSSDCA, NOAA GML, IPCC AR6
  Annex III): facts with citations. NOAA GML asks for credit; the IPCC table is CC BY 4.0 (credit).
- **`SOURCES.md` itself**: own text, CC BY 4.0; the quotations stay their authors', each attributed. For the
  public copy: one absolute local path (the Fu-Liou file, §Surface albedo by type) and the mentions of
  sibling folders ((a local copy, not public), (a local copy, not public)) mean nothing outside the working copy and are to be
  replaced by the release script (`tools/public_release.mjs`).
- **Browser storage:** best challenge scores are kept in `localStorage` (`planeta-wyzwania`) on the device
  only, never sent; no cookies, no trackers. A one-line note on the page will say so.
- **Not on the page yet:** ISCCP-H ("No constraints on data access or use", session 19), CERES EBAF (CC BY
  4.0, session 19), HadCRUT5 (session 19): their terms apply when the Earth clouds reach the page.
- **Hosting found:** GitHub Pages limits and rules
  (https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits): sites up to 1 GB,
  a soft 100 GB a month of traffic; not for online businesses, shops or commercial SaaS, nor for passwords
  or card numbers. https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages
  (static pages only). Zenodo's GitHub integration gives each release a DOI and reads `CITATION.cff` or
  `.zenodo.json` (https://help.zenodo.org/docs/github/describe-software/; Software Heritage archiving:
  https://blog.zenodo.org/2024/10/21/2024-10-21-swh/). Search results only, pages not read in full.
- **Verdict:** nothing found blocks publishing. Before the first public release: the HITRAN2016 and MT_CKD
  references, a credits section (page and README), the release script's clean `SOURCES.md`, the storage note.

## Session 21 (2026-12-19): humidity from the model's own state (`TODO.md` §LATER)
Found by a literature search (subagent, Opus); quotes with locations, constants and Earth checks in
(a local copy, not public) (outside the repo), PDFs beside it, one folder each. Summary:
`learnings/humidity-places-are-sourced-values-are-not.md`. The list below is the subagent's, copied as it gave it.

Read in full or in the relevant parts (PDFs in this folder, outside the repo):
- Pierrehumbert, Brogniez, Roca 2007, chapter 6 in *The Global Circulation of the Atmosphere* (Princeton UP), pp. 143-185;
  arXiv:2507.08824; author copy https://users.physics.ox.ac.uk/~pierrehumbert/papers/CaltechWater.pdf. Licence not stated.
- Schneider, O'Gorman, Levine 2010, Rev. Geophys. 48, RG3001, doi:10.1029/2009RG000302; https://pog.mit.edu/src/schneider_water_vapor_dynamics_review_2010.pdf (© AGU).
- O'Gorman, Schneider 2008, J. Climate 21, 3815-3832, doi:10.1175/2007JCLI2065.1; CaltechAUTHORS bd2ae-7qf61 (no commercial rights).
- Siler, Roe, Armour 2018, J. Climate 31(18), 7481-7493, doi:10.1175/JCLI-D-18-0081.1; https://earthweb.ess.washington.edu/roe/GerardWeb/Publications_files/SilerEtal_HydroCycle_JCIim18.pdf (© AMS).
- Frierson, Lu, Chen 2007, Geophys. Res. Lett. 34, L18804, doi:10.1029/2007GL031115; https://atmos.uw.edu/~dargan/papers/flc07.pdf (© AGU).
- Held 2000/2001, "The general circulation of the atmosphere", WHOI GFD Program 2000 proceedings, WHOI-2001-03, doi:10.1575/1912/15 (DOI not checked); https://gfd.whoi.edu/wp-content/uploads/sites/18/2018/03/lectures2000_21464.pdf.
- Wright, Sobel, Galewsky 2010, J. Climate 23(17), doi:10.1175/2010JCLI3488.1 (pages not checked); submitted preprint https://courses.seas.harvard.edu/climate/seminars/pdfs/wright_jcli_09_submitted.pdf.
- Sherwood, Ingram, Tsushima, Satoh, Roberts, Vidale, O'Gorman 2010, J. Geophys. Res. 115, D09104, doi:10.1029/2009JD012585; https://pog.mit.edu/src/sherwood_relative_humidity_2010.pdf (© AGU).
- Byrne, O'Gorman 2016, J. Climate 29(24), 9045-9061, doi:10.1175/JCLI-D-16-0351.1; arXiv:1605.00380; https://pog.mit.edu/src/byrne_land_relative_humidity_decrease_2016.pdf (© AMS).
- Byrne, O'Gorman 2018, PNAS 115(19), 4863-4868, doi:10.1073/pnas.1722312115, PMC5948989 ("PNAS license"); abstract verbatim, body via WebFetch summary only.
- Willeit, Ganopolski, Robinson, Edwards 2022, Geosci. Model Dev. 15, 5905-5948, doi:10.5194/gmd-15-5905-2022, **CC BY 4.0**; code doi:10.5281/zenodo.6877358 (licence not checked).
- Bischoff, Schneider 2014, J. Climate 27, 4937-4951 (end page not checked), doi:10.1175/JCLI-D-13-00650.1; erratum doi:10.1175/JCLI-D-17-0784.1 (not read); CaltechAUTHORS tme1k-y4547.
- Kaspi, Showman 2015, ApJ 804, 60; arXiv:1407.6349 (arXiv licence not checked).
- Yang, Abbot 2014, ApJ 784(2); arXiv:1403.0905 (arXiv licence not checked).
- O'Gorman, Lamquin, Schneider, Singh 2011, J. Atmos. Sci. 68, 3079-3093, doi:10.1175/JAS-D-11-067.1; submitted manuscript https://singh.sci.monash.edu.au/papers/OGorman2011_relative_humidity.pdf.
- Held, Soden 2000, Annu. Rev. Energy Environ. 25, 441-475, doi:10.1146/annurev.energy.25.1.441; https://www.gfdl.noaa.gov/bibliography/related_files/annrev00.pdf.
- Pierrehumbert 2005, J. Geophys. Res. 110, D01111 (DOI not checked); https://courses.seas.harvard.edu/climate/seminars/pdfs/pierrehumbert_05.pdf (© AGU).
- Sherwood, Kursinski, Read 2006, J. Climate 19(24), 6267-6277, doi:10.1175/JCLI3978.1; archived JPL copy (UNT web archive, URL in entry 24).
- Leconte, Forget, Charnay, Wordsworth, Pottier 2013, Nature 504, 268-271, doi:10.1038/nature12827, arXiv:1312.3337 (already [`leconte2013`]; humidity parts read now).
- Held 2014, "47. Relative humidity over the oceans", Isaac Held's Blog (GFDL), via WebFetch only; not peer reviewed.

Abstract only (CrossRef) or search summary; not read:
- Romps 2014, J. Climate 27(19), 7432-7449, doi:10.1175/JCLI-D-14-00255.1. Author PDF https://www.romps.berkeley.edu/papers/pubdata/2013/lapse/13lapse.pdf unreachable from here. **User to fetch.**
- Shakespeare, Roderick 2024, J. Adv. Model. Earth Syst. 16(6), e2023MS004168, doi:10.1029/2023MS004168, **CC BY 4.0**; Wiley 403 to scripts. **User to fetch.**
- Sherwood, Meyer 2006, J. Climate 19, 6278-6290, doi:10.1175/JCLI3979.1 (AMS). **User to fetch.**
- Ryoo, Igusa, Waugh 2009, J. Climate 22, 3357-3373, doi:10.1175/2008JCLI2747.1 (AMS; JHU link returned HTML). **User to fetch** (the per-regime r).
- Jentsch 1991a, J. Geophys. Res. 96(D9), 17169-17179, doi:10.1029/91JD01478; Jentsch 1991b, 17181-17193, doi:10.1029/91JD01477 (Wiley).
- Galewsky, Sobel, Held 2005, J. Atmos. Sci. 62, 3353-3367, doi:10.1175/JAS3533.1.
- Couhert, Schneider, Li, Waliser, Tompkins 2010, J. Climate 23, 390-403, doi:10.1175/2009JCLI2952.1; open PDF seen in a search result at https://climate-dynamics.org/wp-content/uploads/2015/08/couhert_wvbalance.pdf (not fetched).
- Pierrehumbert 1998, Geophys. Res. Lett. 25, 151-154, doi:10.1029/97GL03563.
- Minschwaner, Dessler 2004, J. Climate 17(6), 1272-1282, doi:10.1175/1520-0442(2004)017<1272:WVFITT>2.0.CO;2 (no abstract on CrossRef).
- Mbengue, Schneider 2018, J. Atmos. Sci. 75(3), 841-856, doi:10.1175/JAS-D-17-0098.1.
- Donohoe, Marshall, Ferreira, McGee 2013, J. Climate 26, 3597-3618, doi:10.1175/JCLI-D-12-00467.1.
- Sherwood, Roca, Weckwerth, Andronova 2010, "Tropospheric water vapor, convection, and climate", Rev. Geophys. 48(2), doi:10.1029/2009RG000301; HAL copy https://polytechnique.hal.science/hal-01139726/file/Sherwood_et_al-2010-Reviews_of_Geophysics.pdf blocked by bot protection (licence field: HAL authorisation). Not read.
- Peixoto, Oort 1996, "The climatology of relative humidity in the atmosphere", J. Climate 9(12), 3443-3463, doi:10.1175/1520-0442(1996)009<3443:TCORHI>2.0.CO;2 (cited by Siler et al. 2018 for 80% over oceans; no abstract on CrossRef).
- Dai 2006, "Recent climatology, variability, and trends in global surface humidity", J. Climate 19, 3589-3606, doi:10.1175/JCLI3816.1 (found by lookup; not read; an observed surface-RH climatology by land and ocean).
- Held, Hou 1980, J. Atmos. Sci. 37, 515-533, doi:10.1175/1520-0469(1980)037<0515:NASCIA>2.0.CO;2 (formula read via Held 2000 and Schneider et al. 2010).
- Lu, Vecchi, Reichler 2007, Geophys. Res. Lett. 34, L06805, doi:10.1029/2006GL028443 (Hadley expansion ~0.3°/K, cited secondhand).
- Pierrehumbert 1995, "Thermostats, radiator fins, and the local runaway greenhouse", J. Atmos. Sci. 52, 1784-1806, doi:10.1175/1520-0469(1995)052<1784:TRFATL>2.0.CO;2.
- Fildier et al. 2023, AGU Advances, doi:10.1029/2023AV000880 (low-level radiative cooling in subsidence; search summary only).
- Albright, Stevens, Wirth 2025, "Estimating near-surface specific humidity over the ocean", EGUsphere preprint, doi:10.5194/egusphere-2025-3551 (CC BY 4.0; search result only).
- Not found or not reachable: Fanning and Weaver 1996 (EMBM, not located); Weaver et al. 2001, Atmosphere-Ocean 39, 361-428 (UVic ESCM; server https://terra.seos.uvic.ca unreachable); Lindzen and Hou 1988 (named in the brief; lookup failed, not read).

## Session 22 (2026-12-19): why real deserts are warm (`TODO.md` §NEXT 5.2)
Found by a literature search (subagent, Opus); quotes with locations, the observed desert-minus-ocean numbers and
ranked designs in (a local copy, not public) (outside the repo), PDFs beside it, one folder
each; its data scripts in (a local copy, not public). The list below is the subagent's, copied as
it gave it. Not yet summarised in `learnings/`.

Read in full or in the relevant parts (PDFs in this folder, outside the repo):
- Wilber, Kratz, Gupta 1999, NASA/TP-1999-209362, NTRS 19990100634 (US Gov. work); Appendix B checked on the rendered page.
- Byrne, O'Gorman 2013, J. Climate 26(12), 4000-4016, doi:10.1175/JCLI-D-12-00262.1, read as ch. 2 of Byrne 2014 PhD thesis
  (MIT), https://pog.mit.edu/src/byrne_thesis_2014.pdf.
- Byrne, O'Gorman 2013, Geophys. Res. Lett. 40, 5223-5227, doi:10.1002/grl.50971; https://pog.mit.edu/src/byrne_warming_contrast_relative_humidities_2013.pdf (© AGU).
- Gunning, Nisancioglu, Capron, van de Wal 2025, Geosci. Model Dev. 18, 2479-2508, doi:10.5194/gmd-18-2479-2025, CC BY 4.0.
- Stassen, Dommenget, Loveday 2019, Geosci. Model Dev. 12, 425-440, doi:10.5194/gmd-12-425-2019, CC BY 4.0.
- Jin, Dickinson 2010, Environ. Res. Lett. 5, 044004, doi:10.1088/1748-9326/5/4/044004 ("OPEN ACCESS"; licence text not read).
- Pierrehumbert, "A First Course in Climate" draft notes, https://users.physics.ox.ac.uk/~pierrehumbert/geo232/Notes.pdf
  (not peer reviewed).
- climlab `meridional_moist_diffusion.py` (MIT licence), Rose 2018, J. Open Source Softw. 3(24), 659,
  doi:10.21105/joss.00659 (CC BY 4.0).
- Data computations (mine, entries 6, 9, 14): CRU absolute (Jones et al. 1999), CERES EBAF 4.2.1, ISCCP-H 2000-2016, all
  already in `SOURCES.md`.

Abstract only (CrossRef or publisher page):
- Huang, Chen, Flanner, Yang, Feldman, Kuo 2018, J. Climate 31(9), 3711-3727, doi:10.1175/JCLI-D-17-0125.1.
- Chen, Huang, Chen, Flanner 2019, J. Climate 32(15), 4873-4890, doi:10.1175/JCLI-D-18-0615.1; conference abstract AMS 2019
  Annual Meeting paper 352480 (via WebFetch; "up to 1.2 K").
- Charney 1975, QJRMS 101(428), 193-202, doi:10.1002/qj.49710142802; Charney, Stone, Quirk 1975, Science 187(4175), 434-435,
  doi:10.1126/science.187.4175.434.
- Gamo 1996, Boundary-Layer Meteorol. 79(3), 265-278, doi:10.1007/BF00119441.
- Evan, Flamant, Lavaysse, Kocha, Saci 2015, J. Climate 28(1), 108-123, doi:10.1175/JCLI-D-14-00039.1.
- Becker, Stevens 2014, JAMES 6(4), 1205-1223, doi:10.1002/2014MS000369, CC BY-NC-ND 4.0.
- Rochetin, Lintner, Findell, Sobel, Gentine 2014, J. Climate 27(23), 8611-8629, doi:10.1175/JCLI-D-13-00654.1.
- Hwang, Frierson 2010, Geophys. Res. Lett. 37(24), doi:10.1029/2010GL045440.
- Haywood, Allan, Culverwell, Slingo, Milton, Edwards, Clerbaux 2005, J. Geophys. Res. 110(D5), doi:10.1029/2004JD005232.
- Abe, Abe-Ouchi, Sleep, Zahnle 2011, Astrobiology 11(5), 443-460, doi:10.1089/ast.2010.0545.
- Romps 2017, J. Atmos. Sci. 74(12), 3891-3900, doi:10.1175/JAS-D-17-0102.1.

Title/DOI only (verified on CrossRef, nothing read):
- Dommenget, Flöter 2011, Clim. Dyn. 37(11-12), 2143-2165, doi:10.1007/s00382-011-1026-0.
- Joshi, Gregory, Webb, Sexton, Johns 2008 (online 2007), Clim. Dyn. 30(5), 455-465, doi:10.1007/s00382-007-0306-1.
- Pierrehumbert 1995, J. Atmos. Sci. 52(10), 1784-1806, doi:10.1175/1520-0469(1995)052<1784:TRFATL>2.0.CO;2.
- Manabe 1969, Mon. Weather Rev. 97(11), 739-774, doi:10.1175/1520-0493(1969)097<0739:CATOC>2.3.CO;2.
- Bolton 1980, Mon. Weather Rev. 108(7), 1046-1053, doi:10.1175/1520-0493(1980)108<1046:TCOEPT>2.0.CO;2.
- Lawrence 2005, Bull. Amer. Meteor. Soc. 86(2), 225-234, doi:10.1175/BAMS-86-2-225.

Seen in search results only, not checked: Bintanja 1997 (cited by ZEMBA for land W = 0.7); a 2022 J. Climate paper deriving
the diffusive MSE flux (search summary; not identified); Yang et al. on Saharan dust TOA forcing from TRMM-CERES
(https://arroma.uiowa.edu/docs/publication/paper_pdf/2003/xliu_IJRS_final_print.pdf, not read); Alamirew et al. / Fennec
radiation budget papers (not located).

## Session 25 (2026-12-20): the review of the moist transport, and D_MOIST measured with the height term (`SCOPE.md` §Amendments 2026-12-20, session 25)
- **The moist diffusivity, measured again: D_MOIST = 0.3298 W/m²/K** (north 0.3246, south 0.3344), in
  `src/physics.js` since 2026-12-20 (user's choice after the review). `tools/moist_diffusivity.py` →
  `tools/moist_diffusivity.json`, as session 24's entry below, with one term added to the observed moist static
  energy: h/cp = T + (L/cp) r w*(T) + g z / cp. The observed temperatures are at the real height of the ground and the
  model's ground is at sea level. Without the term the same script gives session 24's 0.3091 (north 0.3089, south
  0.3086; stored as `D_moist_no_height`).
- **The ground's height:** ISCCP-H HGM [`isccp_h`] (the files of session 19, (a local copy, not public)),
  variable `eqheight` ("Equal-area cell mean topographic height", m, with `eqlat` and `eqarea`), read from the file of
  2000-01. Area-weighted by 5° row: 2605, 1899, 1823 and 1229 m from 87.5 S to 72.5 S, global mean 241 m. The
  dataset's own source for the topography was not looked up.
- **g = 9.80665 m/s²:** NIST, "CODATA Value: standard acceleration of gravity", g_n = 9.806 65 m s⁻², standard
  uncertainty "(exact)", "Source: 2022 CODATA" (https://physics.nist.gov/cgi-bin/cuu/Value?gn, read 2026-12-20).
- **The height term of moist static energy,** h = cp T + L q + g z: the standard definition (e.g. Hwang and Frierson
  2010 and climlab's docstring, session 24's entries, both of which diffuse it at one level). No new paper read.
- The review's scripts: `tools/review_moist_transport/` (numbers in `DIARY.md` 2026-12-20, session 25).

## Session 24 (2026-12-20): moist static energy transport and the humidity by surface (`SCOPE.md` §Amendments 2026-12-20, session 24)
- **HadISDH**, measured near-surface humidity (2 m air over land; ships' readings over the sea, see the marine
  file below), monthly 5° grids (the model's own grid), files in
  (a local copy, not public) (outside the repo), downloaded 2026-12-20 from
  https://www.metoffice.gov.uk/hadobs/hadisdh/ (`downloadLAND.html`, `downloadMARINE.html`):
  - land 4.6.1.2024f, `HadISDH.landRH.4.6.1.2024f_FLATgridHOM5by5_anoms9120.nc` (sha256 98a3c6a3...), variable
    `rh_abs` ("monthly mean 2m relative humidity"). File's own attributes: "HadISDH is distributed under the Open
    Government Licence: http://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/. The data are freely
    available for use with attribution to the data providers. Please cite Willett et al.,(2014)". Willett, K. M., Dunn,
    R. J. H., Thorne, P. W., Bell, S., de Podesta, M., Parker, D. E., Jones, P. D., Williams Jr., C. N. (2014), "HadISDH
    land surface multi-variable humidity and temperature record for climate monitoring", Clim. Past 10, 1983-2006,
    doi:10.5194/cp-10-1983-2014. Source of the station data: HadISD 3.4.1.2024f (Dunn et al. 2016) from NOAA NCEI's ISD
    (Smith, Lott, Vose 2011, BAMS 92, 704-708, doi:10.1175/2011BAMS3015.1).
  - marine 1.6.1.2024f, `HadISDH.marineRH.1.6.1.2024f_BClocalSHIP5by5both_anoms9120.nc` (sha256 de676069...), ships
    from ICOADS 3.0.0 and 3.0.2; the file cites "Willett, Dunn, et al, 2020" (the page links
    `Willettetal2020_HadISDHmarine.pdf`; the full reference not yet read: Willett et al. 2020, HadISDH.marine,
    Earth Syst. Sci. Data, not checked). Licence: the download page says Open Government Licence UK; the marine file
    has no licence attribute. Its variable is "Monthly Mean Relative Humidity", with no height: the outside review of
    2026-12-20 (finding 13) says the ships' readings are brought to about 10 m, citing Willett et al. 2020, ESSD 12,
    2853, https://essd.copernicus.org/articles/12/2853/2020/, sect. 3.3.2 (not yet read here), and the download page
    https://www.metoffice.gov.uk/hadobs/hadisdh/downloadMARINE.html; so "near-surface", not "2 m", for the sea.
  - Used: `tools/hadisdh_humidity_by_type.py` → `tools/hadisdh_humidity.json` → `NEAR_SURFACE_RH` in `src/physics.js`:
    whole years 2000-2016, area-weighted over the Earth preset's cells of each type with every calendar month: ocean
    **0.7953** (552 of 1707 cells), vegetation **0.6615** (436 of 511), desert **0.3929** (40 of 58), barren = tundra and
    ice sheet **0.7441** (19 of 316: thin). Over the Sahara rows desert 36-43%, ocean 78-79%. ISCCP-H's satellite value
    (sessions 20, 23) agrees over desert (38-42%) and is higher over the ocean (83-100%); the user chose HadISDH as the
    direct measurement. Peixoto and Oort 1996's ~80% over the oceans (cited by Siler et al. 2018, session 21 list) is
    the classic value it matches.
- **The moist diffusivity, measured:** `tools/moist_diffusivity.py` → `tools/moist_diffusivity.json`: CERES EBAF
  4.2.1's (session 19) implied northward transport, 2000-03 to 2016-12, global mean +0.850 W/m² removed, peak
  5.78 PW at 35 N and 5.75 PW at 35 S (Trenberth and Caron 2001, "Estimates of Meridional Atmosphere and Ocean Heat
  Transports", J. Climate 14(16), 3433-3443, verified on CrossRef 2026-12-20,
  doi:10.1175/1520-0442(2001)014<3433:EOMAAO>2.0.CO;2, give about 5.8 PW: the method and number as commonly cited,
  the paper not read this session); the gradient of h/cp from CRU absolute + HadCRUT5 2000-2016 per cell (session 19's
  files) and `NEAR_SURFACE_RH` by the preset's map. Least squares over the row edges: **D_MOIST = 0.3091 W/m²/K**
  (north 0.3089, south 0.3086); **replaced the same day by 0.3298, with the ground's height in the observed h
  (session 25's entry above).** The same with temperature alone: north 0.684, south 0.492, global 0.572 (North et al.
  1981's 0.649 was fitted to the north). Earth's radius 6371.000 km: NASA NSSDCA Earth Fact Sheet ("Volumetric mean
  radius", checked on the page 2026-12-20).
  **How well one D carries the transport** (since 2026-12-21, outside review finding 12; `fit_report` in the json): at
  0.3298, D G against CERES's F has an rms of 0.91 PW over the 35 edges (peak 5.78 PW); largest misses at 10 N (+0.28
  against +3.05 PW) and 5 N (-0.95 against +1.66); the flow runs against CERES at the equator (-0.70 against +0.17) and
  at 5 N. Without the height term 1.17 PW (worst at 70 S, -4.87 against -1.61). Spreading near-surface h cannot carry
  the northward flow there: the observed h rises northward up to the row at 7.5 N.
- **The formula:** h/cp = T + (L/cp) r w*(T), transport down the gradient of near-surface moist static energy:
  climlab's `MeridionalMoistDiffusion` docstring (Rose 2018, session 22 list; MIT), Hwang and Frierson 2010, Siler et
  al. 2018 (session 21 list). Spreading it with r by painted surface, on a map, is this project's own step (no
  published 2-D model found doing it, (a local copy, not public)).
- **Thermodynamic constants**, the same as the table's columns (PyRADS `pyrads/phys.py`, MIT, Datasets/code table;
  used through `tools/olr_pyrads/olr_column.py`): L = 2.493e6 J/kg (`H2O.L_vaporization_TriplePoint`), cp = 1004
  J/kg/K (`air.cp`), Rv = Rstar/18 with Rstar = 1000 k N_avogadro (k = 1.38065812e-23, N_avogadro = 6.022136736e23),
  eps = 18/28.97 (molecular weights), e* = 611 Pa × exp(-(L/Rv)(1/T - 1/273.15)) (`get_satvps` with
  `H2O.TriplePointP`, `H2O.TriplePointT`), over 1 bar of dry air (`ps_dry`).
