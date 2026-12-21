// Planeta challenges: goals with physical answers that the model itself checks. No answer is
// stored anywhere: a run wins when the model's own state meets the goal, and "ask the model"
// searches the same model live. No page code here, so the same file runs in the browser and
// in Node (tests/run-checks.mjs). The starting planets and goal lines are game settings, not
// physics (SOURCES.md, session 15). Page text in Polish: plain, no em or en dash.

(function (root, factory) {
  const node = typeof module === 'object' && module.exports;
  const P = node ? require('./physics.js') : root.Planeta, E = node ? require('./earth.js') : root.PlanetaEarth;
  if (!P || !E) throw new Error('src/physics.js and src/earth.js must be loaded before src/challenges.js');
  const api = factory(P, E);
  if (node) module.exports = api;
  else root.PlanetaChallenges = api;
})(typeof self !== 'undefined' ? self : this, function (P, E) {
  'use strict';

  const { Model, PARAMS, SURFACE, YEAR } = P;
  const S0 = PARAMS.S0_EARTH;
  const FROZEN = 0.99;            // ice share that counts as frozen over
  // Absorbed and outgoing heat this close (W/m2), for this long (years), at unchanged inputs.
  // Calm: the planet hardly changes, but near a tipping point it may still go. Settled: it stays.
  // A lingering planet stays above 0.0003 W/m2 except very close to the edge: at 0.90 x Sun, 490.4 ppm
  // (0.3 ppm or less below the CO2 edge) never gets below 0.00064 and freezes in year 3523, while
  // 490.7 ppm settles and stays (D_MOIST 0.3298, 2026-12-20; tools/review_moist_transport/settled_line.mjs).
  // With D_MOIST 0.3091 the same held at 442 ppm (never below 0.00042), where a line of 0.001 had called
  // it settled in year 984 (tools/false_calm.mjs, learnings/a-calm-planet-can-still-tip.md).
  const CALM_IMBALANCE = 0.05, CALM_YEARS = 30;
  const SETTLED_IMBALANCE = 0.0003, SETTLED_YEARS = 10;
  const LONG_STEP = 50 * YEAR, LONG_TOL = 2e-4, LONG_MAX = 200;   // C per step: settle() only
  // A planet near a tipping point can look settled for thousands of years and still tip (outside
  // review 2026-12-20, finding 08: at 490.45 ppm "Ratuj ocean" was won in year 2064 and the planet
  // froze in year 5808). So a win that needs a settled planet waits for the model's own check: a
  // copy in long steps must come to rest, changing by less than CONFIRM_TOL in a step, which only a
  // stable equilibrium does (491 ppm: after 853 steps, 495 ppm: 312). A copy that freezes over,
  // crosses a limit, or changes faster for CONFIRM_GROWING steps in a row (it is passing the
  // tipping point: at 490.45 ppm the change sinks to 1.7e-4 C and then grows) is no win; still
  // moving after CONFIRM_MAX steps, undecided (2026-12-20, the user's choice: the model confirms).
  const CONFIRM_TOL = 1e-9, CONFIRM_GROWING = 100, CONFIRM_MAX = 2000;
  // The rules' version: bump it whenever the physics or a goal line changes, so a record won under
  // other rules is kept apart, as archived (finding 11; the page stores it with each record).
  const RULES = '2026-12-20';

  const fmt = (x, d = 1) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toLocaleString('pl-PL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const sunShare = m => 100 * m.solarConstant / S0;
  const atToday = m => Math.abs(sunShare(m) - 100) <= 0.5;   // back at today's star, to 0.5%
  const inputsOf = m => [m.solarConstant, m.obliquity, m.co2, m.cloud].join(' ');

  // Long implicit steps towards the steady state, which does not depend on the step length
  // (agrees with one-year steps: tests/run-checks.mjs).
  function settle(m) {
    for (let s = 0; s < LONG_MAX; s++) if (m.step(LONG_STEP) < LONG_TOL) return;
  }

  function copyOf(m) {
    return new Model({ surface: m.surface, initialT: m.T, solarConstant: m.solarConstant, obliquity: m.obliquity, cloud: m.cloud, co2: m.co2 });
  }

  // The model's check of a settled-looking planet (see CONFIRM_TOL): true if a copy comes to rest
  // and still meets the goal there, false if not, null if undecided. Yields between long steps.
  function* confirmSettled(ch, m) {
    const c = copyOf(m);
    let prev = Infinity, growing = 0;
    for (let s = 0; s < CONFIRM_MAX; s++) {
      const change = c.step(LONG_STEP), d = c.diagnostics();
      if (d.events.length || d.iceCover >= FROZEN) return false;
      if (change < CONFIRM_TOL) return ch.holds(c, d);
      growing = change > prev ? growing + 1 : 0;
      prev = change;
      if (growing >= CONFIRM_GROWING) return false;
      yield;
    }
    return null;
  }
  const now = () => typeof performance !== 'undefined' ? performance.now() : Date.now();

  // Share of the planet painted as desert (deserts of the map included), in %.
  function desertShare(m) {
    const g = m.grid;
    let a = 0;
    for (let k = 0; k < g.n; k++) if (m.surface[k] === SURFACE.DESERT) a += g.area[Math.floor(k / g.nx)];
    return 100 * a / (4 * Math.PI);
  }

  // Ice share between two absolute latitudes (degrees), by area.
  function iceBetween(m, lo, hi) {
    const g = m.grid;
    let s = 0, a = 0;
    for (let j = 0; j < g.ny; j++) {
      const lat = Math.abs(g.lat[j]) * 180 / Math.PI;
      if (lat < lo || lat > hi) continue;
      for (let i = 0; i < g.nx; i++) { s += g.area[j] * P.iceFraction(m.T[j * g.nx + i]); a += g.area[j]; }
    }
    return s / a;
  }
  // The model's own test of an ice belt: ice at the equator, none at the poles.
  const hasBelt = m => iceBetween(m, 0, 5) >= 0.1 && iceBetween(m, 80, 90) <= 0.01;

  const LIST = [
    {
      id: 'freeze-earth', title: 'Zamroź Ziemię',
      goal: 'Przyciemnij gwiazdę tak, żeby zamarzła cała planeta. Im mniejsza zmiana, tym lepiej. Liczy się najciemniejsza chwila, więc zmieniaj powoli i czekaj, aż planeta się ustali.',
      hint: 'Schodź małymi krokami. Lód rośnie po każdym kroku i po chwili staje. Aż przy którymś kroku nie stanie.',
      start: { map: 'earth', sun: 1, settle: true }, levers: ['lum'], brushes: ['look'],
      check: (run, m, d) => d.iceCover >= FROZEN ? run.sunMin : null,
      scoreText: s => `${fmt(s)}% światła`,
      live: (run, m, d) => `Światło: teraz ${fmt(sunShare(m))}%, najciemniej ${fmt(run.sunMin)}% dzisiejszego. Lód: ${fmt(100 * d.iceCover, 0)}%.`,
      winText: (run, m, d, s) => `Zamarzła! Wystarczyło ${fmt(s)}% dzisiejszego światła. Każdy nowy kawałek lodu odbijał więcej światła i chłodził planetę dalej, aż lód doszedł do równika. Teraz odbija ${fmt(100 * d.planetaryAlbedo, 0)}% światła, a przedtem ${fmt(100 * run.first.albedo, 0)}%.`,
      answer: {
        set: (m, v) => m.setSun(v * S0, m.obliquity), lo: 0.9, hi: 1, tol: 0.001, pastAtLo: true,
        past: d => d.iceCover >= FROZEN,
        text: v => `Model sprawdził to sam: ta Ziemia zamarza, gdy światła jest mniej niż około ${fmt(100 * v)}% dzisiejszego.`,
      },
    },
    {
      id: 'thaw', title: 'Odmroź śnieżkę',
      goal: 'Ziemia jest cała zamarznięta, choć gwiazda świeci jak dziś. Rozjaśnij gwiazdę jak najmniej, żeby lód stopniał. Potem wróć do dzisiejszego światła (1,00 × Słońce) i poczekaj, aż planeta się ustali, z lodem poniżej 20%.',
      hint: 'Kiedy lód puści, planeta szybko się nagrzewa. Jeśli oceany zrobią się za gorące, model się zatrzyma: wróć wtedy do dzisiejszego światła przyciskiem pod suwakiem i naciśnij Start.',
      start: { map: 'earth', frozen: true, sun: 1, settle: true }, levers: ['lum'], brushes: ['look'], chart: 'trail', trailX: 'sun', lowIsBetter: true,
      holds: (m, d) => atToday(m) && d.iceCover < 0.2,
      check: (run, m, d) => run.confirmed(m, d) ? run.sunMax : null,
      // A button that puts the star back exactly: the slider has 1000 notches and the win 5 each way.
      back: { lever: 'lum', value: 1, label: 'Dzisiejsze światło (1,00)' },
      // What the player still has to do, said by the live line: without it a thawed planet at
      // 1,006 x Sun settles and nothing is reported (the user's case, 2026-11-15).
      next: (run, m, d, paused) => {
        const thawed = Math.min(run.iceMin, d.iceCover) < 0.2;     // at some time in this attempt
        if (run.iceMin < 0.95 && d.iceCover >= FROZEN) return 'Zamarzła z powrotem. Rozjaśnij gwiazdę jeszcze raz i wróć dopiero, gdy lód stopnieje.';
        if (thawed && !atToday(m)) return 'Lód stopniał. Teraz wróć do dzisiejszego światła: naciśnij przycisk „Dzisiejsze światło”' + (paused ? ', a potem Start.' : '.');
        if (thawed && d.iceCover < 0.2 && !run.isSettled(m)) return 'Światło jest znów dzisiejsze. ' + (paused ? 'Naciśnij Start i poczekaj, aż planeta się ustali.' : 'Poczekaj, aż planeta się ustali.');
        return null;
      },
      scoreText: s => `${fmt(s)}% światła`,
      live: (run, m, d) => `Światło: teraz ${fmt(sunShare(m))}%, najjaśniej ${fmt(run.sunMax)}% dzisiejszego. Lód: ${fmt(100 * d.iceCover, 0)}%. Średnio ${fmt(d.meanT)} °C.`,
      winText: (run, m, d, s) => `Wróciła! Przy tym samym świetle, przy którym miała ${fmt(run.first.meanT)} °C, ma teraz ${fmt(d.meanT)} °C. Żeby ją odmrozić, trzeba było aż ${fmt(s)}% dzisiejszego światła, bo zamarznięta odbijała ${fmt(100 * run.first.albedo, 0)}% światła. Jedna gwiazda, dwa różne klimaty.`,
      answer: {
        set: (m, v) => m.setSun(v * S0, m.obliquity), lo: 1, hi: 1.2, tol: 0.001, pastAtLo: false,
        past: d => d.iceCover < 0.5,
        text: v => `Model sprawdził to sam: ta śnieżka puszcza dopiero przy około ${fmt(100 * v)}% dzisiejszego światła.`,
      },
    },
    {
      id: 'save-ocean', title: 'Ratuj ocean',
      goal: 'Ta gwiazda daje 90% światła Słońca i ocean zacznie zamarzać, gdy tylko naciśniesz Start. Dodaj CO2, zanim lód dojdzie do równika. Liczy się najmniejsza ilość CO2, przy której planeta się ustali i nie zamarznie.',
      hint: 'Czas płynie tu wolniej: krok to 1 miesiąc, a gdy lód stanie, przyspieszy do 1 roku. Kiedy uratujesz ocean, możesz powoli zmniejszać CO2 i szukać granicy. Blisko niej planeta długo się waha.',
      start: { map: 'ocean', sun: 0.9, month: true }, levers: ['co2'], brushes: ['look'], lowIsBetter: true,
      holds: (m, d) => d.iceCover < 0.9,
      check: (run, m, d) => run.confirmed(m, d) ? m.co2 : null,
      lost: d => d.iceCover >= FROZEN,
      scoreText: s => `${fmt(s, 0)} ppm`,
      live: (run, m, d) => `CO2: ${fmt(m.co2, 0)} ppm. Lód: ${fmt(100 * d.iceCover, 0)}%. Średnio ${fmt(d.meanT)} °C.`,
      winText: (run, m, d, s) => `Ocean uratowany przy ${fmt(s, 0)} ppm CO2! Planeta oddaje mniej ciepła, więc lód się zatrzymał: ${fmt(100 * d.iceCover, 0)}% planety jest pod lodem. Spróbuj zejść niżej.`,
      lostText: 'Zamarzła, a przy zamarzniętej planecie więcej CO2 już nie wystarczy. Naciśnij Od nowa.',
      answer: {
        set: (m, v) => m.setCO2(v), lo: PARAMS.CO2_MIN, hi: PARAMS.CO2_MAX, log: true, tol: 0.01, pastAtLo: true,
        past: d => d.iceCover >= FROZEN,
        text: v => `Model sprawdził to sam: przy tej gwieździe ocean utrzyma się od około ${fmt(v, 0)} ppm CO2. Dziś jest go ${fmt(PARAMS.CO2_TODAY, 0)} ppm.`,
      },
    },
    {
      id: 'desert', title: 'Zamroź pustynią',
      goal: 'Ta planeta to sam ocean, z lodem przy biegunach. Gwiazdy nie wolno ruszać. Namaluj pustynię, która odbija więcej światła niż ocean, tak żeby zamarzła cała planeta. Im mniej pustyni, tym lepiej. Ważne, gdzie malujesz i jaki kształt.',
      hint: 'Malowanie na lodzie nic nie daje. Sprawdź, czy lepszy jest cienki pas wokół planety, czy jedna zwarta plama, i w którym miejscu.',
      start: { map: 'ocean', sun: 0.95, settle: true }, levers: [], brushes: ['desert', 'ocean', 'look'], lowIsBetter: true,
      check: (run, m, d) => d.iceCover >= FROZEN ? run.desertMax : null,
      scoreText: s => `${fmt(s)}% pustyni`,
      live: (run, m, d) => `Pustynia: teraz ${fmt(desertShare(m))}%, najwięcej ${fmt(run.desertMax)}% planety. Lód: ${fmt(100 * d.iceCover, 0)}%.`,
      winText: (run, m, d, s) => `Zamarzła! Wystarczyła pustynia na ${fmt(s)}% planety. W tym modelu najmocniej działa zwarta plama przy równiku, gdzie światła jest najwięcej. Cienki pas robi niewiele: ogrzewają go sąsiednie piksele z obu stron.`,
    },
    {
      id: 'belt', title: 'Pas lodu',
      goal: 'Zrób planetę na opak: lód przy równiku, a przy biegunach ani trochę. Ustaw gwiazdę i nachylenie osi. Im więcej lodu utrzyma się w pasie, tym lepiej.',
      hint: 'Poszukaj dużego nachylenia osi. Potem przyciemniaj gwiazdę. Pas trzyma się tylko w bardzo wąskim zakresie światła: przyciemniaj po 0,001 i za każdym razem czekaj, aż planeta się ustali. O krok za daleko zamarznie cała planeta.',
      start: { map: 'ocean', sun: 1, settle: true }, levers: ['lum', 'tilt'], brushes: ['look'], view: 'temp',
      // to 0.1 points, so that a belt still creeping by a hair is not a new record every year
      holds: (m, d) => d.iceCover < 0.5 && hasBelt(m),
      check: (run, m, d) => run.confirmed(m, d) ? Math.round(1000 * d.iceCover) / 10 : null,
      scoreText: s => `${fmt(s)}% lodu`,
      live: (run, m, d) => `Lód: przy równiku ${fmt(100 * iceBetween(m, 0, 5), 0)}%, przy biegunach ${fmt(100 * iceBetween(m, 80, 90), 0)}%, razem ${fmt(100 * d.iceCover)}% planety.`,
      winText: (run, m, d, s) => `Pas lodu się trzyma, ${fmt(s)}% planety! Przy tak dużym nachyleniu osi bieguny dostają w ciągu roku więcej światła niż równik, więc to równik marznie pierwszy. Spróbuj utrzymać więcej lodu.`,
      lostText: 'Zamarzła cała planeta, a to nie pas. Naciśnij Od nowa.',
      lost: d => d.iceCover >= FROZEN,
    },
    {
      id: 'collapse', title: 'Załam pas lodu',
      goal: 'Ta planeta ma wąski pas lodu przy równiku, a jej gwiazda daje 92% światła Słońca. Przechylaj oś i znajdź najmniejsze nachylenie, przy którym pas się załamie i zamarznie cała planeta. Liczy się największe nachylenie, przy którym płynął czas.',
      hint: 'Blisko granicy planeta długo się waha. Lód rośnie bardzo wolno, a potem wszystko dzieje się naraz. Nie spiesz się.',
      // tilt 72: the first whole degree with a belt by hasBelt at this star, 10.1% ice at the equator
      // (outside review 2026-12-20, finding 09: at tilt 60 it was 1.4%; the user's choice)
      start: { map: 'ocean', sun: 0.92, tilt: 72, settle: true }, levers: ['tilt'], brushes: ['look'], view: 'temp', lowIsBetter: true,
      check: (run, m, d) => d.iceCover >= FROZEN ? run.tiltMax : null,
      scoreText: s => `${fmt(s)}°`,
      live: (run, m, d) => `Nachylenie: teraz ${fmt(m.obliquity)}°, najwięcej ${fmt(run.tiltMax)}°. Lód: ${fmt(100 * d.iceCover)}%.`,
      winText: (run, m, d, s) => `Załamał się przy ${fmt(s)}°! Większy pas odbija więcej światła, więc równik jest jeszcze zimniejszy i pas rośnie dalej. Blisko granicy to ochłodzenie prawie równoważy to, że zimniejsza planeta oddaje mniej ciepła w kosmos, dlatego tak długo się waha.`,
      answer: {
        set: (m, v) => m.setSun(m.solarConstant, v), lo: 72, hi: 90, tol: 0.1, pastAtLo: false,
        past: d => d.iceCover >= FROZEN,
        text: v => `Model sprawdził to sam: pas załamuje się powyżej około ${fmt(v)}°.`,
      },
    },
  ];

  // The planet a challenge starts from, settled if the challenge says so.
  function startModel(ch) {
    const s = ch.start, T0 = PARAMS.T_EARTH_OBSERVED, iceT = P.iceTemperature(0.99);
    const earth = s.map === 'earth' ? E.earthPreset(SURFACE) : null;
    let initialT = T0;
    if (s.frozen) initialT = iceT;
    else if (earth) initialT = Array.from(earth.iceSheet, x => x ? iceT : T0);
    const m = new Model({ surface: earth ? earth.surface : undefined, initialT, solarConstant: s.sun * S0,
      obliquity: s.tilt ?? PARAMS.OBLIQUITY_EARTH, co2: s.co2 ?? PARAMS.CO2_REF, cloud: 1 });
    if (s.settle) { settle(m); m.time = 0; m.lastBudget = null; }
    return m;
  }

  const isBetter = (ch, a, b) => b === null || b === undefined || (ch.lowIsBetter ? a < b : a > b);

  // One attempt at a challenge. Records only what the planet lived through: the inputs at each
  // step of the model, so moving a slider while time stands still costs nothing, and a dip
  // that tips the planet counts even if the slider goes back afterwards.
  class Run {
    constructor(ch, m) {
      const d = m.diagnostics();
      this.ch = ch;
      this.best = null;
      this.lost = false;
      this.first = { albedo: d.planetaryAlbedo, meanT: d.meanT };
      this.sunMin = this.sunMax = sunShare(m);
      this.tiltMax = m.obliquity;
      this.desertMax = desertShare(m);
      this.iceMin = d.iceCover;
      this.key = null;
      this.calmFrom = this.settledFrom = m.time;
      this.pending = null;   // the model's check under way (confirmed)
      this.verdict = null;   // its answer, for one settled spell
    }

    // The map was painted: the planet has to show again that it has settled.
    touched() { this.key = null; }

    // Both ask about the inputs as they are now: a slider moved while time stands still counts.
    calm(m) { return this.key === inputsOf(m) && m.time - this.calmFrom >= CALM_YEARS * YEAR; }
    isSettled(m) { return this.key === inputsOf(m) && m.time - this.settledFrom >= SETTLED_YEARS * YEAR; }

    // Settled, meeting the goal, and confirmed by the model (confirmSettled). The first time in a
    // settled spell (same inputs, settled since the same year) it leaves the check in this.pending
    // for the caller to run (the page in slices, the checks at once: confirmWork) and says no.
    confirmed(m, d) {
      if (!this.isSettled(m) || !this.ch.holds(m, d)) return false;
      const spell = this.key + '@' + this.settledFrom;
      if (this.verdict && this.verdict.spell === spell) return this.verdict.ok === true;
      if (!this.pending || this.pending.spell !== spell) this.pending = { spell, gen: confirmSettled(this.ch, m) };
      return false;
    }
    // Runs the pending check for up to ms milliseconds (all of it by default). True once decided.
    confirmWork(ms = Infinity) {
      const p = this.pending;
      if (!p) return true;
      const t0 = now();
      let r;
      do r = p.gen.next(); while (!r.done && now() - t0 < ms);
      if (!r.done) return false;
      this.pending = null;
      this.verdict = { spell: p.spell, ok: r.value };
      return true;
    }
    // For the live line: 'checking', 'confirmed', 'refused', 'undecided', or null (nothing asked).
    verdictNow(m, d) {
      if (!this.ch.holds || !this.isSettled(m) || !this.ch.holds(m, d)) return null;
      const spell = this.key + '@' + this.settledFrom;
      if (this.verdict && this.verdict.spell === spell) return this.verdict.ok === true ? 'confirmed' : this.verdict.ok === false ? 'refused' : 'undecided';
      return 'checking';
    }

    // After each step of the model. Returns { score, improved } when the goal is met, else null.
    observe(m, d) {
      this.sunMin = Math.min(this.sunMin, sunShare(m));
      this.sunMax = Math.max(this.sunMax, sunShare(m));
      this.tiltMax = Math.max(this.tiltMax, m.obliquity);
      this.desertMax = Math.max(this.desertMax, desertShare(m));
      this.iceMin = Math.min(this.iceMin, d.iceCover);
      const key = inputsOf(m), imbalance = Math.abs(d.absorbed - d.outgoing), changed = key !== this.key;
      if (changed || imbalance >= CALM_IMBALANCE) this.calmFrom = m.time;
      if (changed || imbalance >= SETTLED_IMBALANCE) this.settledFrom = m.time;
      this.key = key;
      if (this.pending && this.pending.spell !== key + '@' + this.settledFrom) this.pending = null;   // a new spell
      this.lost = !!this.ch.lost && this.ch.lost(d);
      const score = this.ch.check(this, m, d);
      if (score === null) return null;
      const improved = isBetter(this.ch, score, this.best);
      if (improved) this.best = score;
      return { score, improved };
    }
  }

  // One probe of the search: does the planet at this lever value end past the edge? It stops at
  // the win check's rest (CONFIRM_TOL), which a planet lingering on the slow passage past a tipping
  // point does not reach, so the search and the win check use one rule (session 27, the user's
  // choice; learnings/long-steps-settle-falsely-near-a-tipping-point.md). The stop until
  // 2026-12-21, 2e-4 C a step, gave the same four answers 1.3-1.6 times faster (tools/search_rest.mjs).
  // Still moving after CONFIRM_MAX steps, its imbalance tells the side: a tipping planet's grows,
  // a settling one's shrinks (learnings/tipping-shows-as-a-growing-imbalance.md). Yields between steps.
  function* probe(a, base, value) {
    const m = copyOf(base), sizes = [];
    a.set(m, value);
    for (let s = 0; s < CONFIRM_MAX; s++) {
      const change = m.step(LONG_STEP), d = m.diagnostics();
      if (a.past(d)) return true;
      if (change < CONFIRM_TOL) return false;
      sizes.push(Math.abs(d.absorbed - d.outgoing));
      yield;
    }
    return sizes[sizes.length - 1] > sizes[sizes.length - 11];
  }

  // The model's own answer, nothing stored: bisection on the lever, each probe a copy of the
  // starting planet. Yields { done, of } after each probe (and nothing between the long steps,
  // so the caller can pause); returns the edge.
  function* askModel(ch) {
    const a = ch.answer, base = startModel(ch);
    let lo = a.lo, hi = a.hi, done = 0;
    const width = () => a.log ? Math.log(hi / lo) : hi - lo;
    const middle = () => a.log ? Math.sqrt(lo * hi) : (lo + hi) / 2;
    const of = Math.ceil(Math.log2(width() / a.tol));
    while (width() > a.tol) {
      const mid = middle(), past = yield* probe(a, base, mid);
      if (past === a.pastAtLo) lo = mid; else hi = mid;
      yield { done: ++done, of };
    }
    return middle();
  }
  function answerNow(ch) {
    const g = askModel(ch);
    for (;;) { const r = g.next(); if (r.done) return r.value; }
  }

  return { LIST, FROZEN, RULES, startModel, Run, askModel, answerNow, isBetter, desertShare, iceBetween, hasBelt, settle };
});
