# Namaluj planetę

**Strona:** https://szymkas02-coder.github.io/namaluj-planete/

Interaktywny model klimatu planety w przeglądarce, dla starszych dzieci i młodzieży. Malujesz powierzchnię planety
(ocean, las, pustynię, tundrę, lód), ustawiasz jasność gwiazdy, odległość od niej, nachylenie osi, chmury i CO2, i
patrzysz, jak zmienia się klimat. Strona otwiera się na Ziemi. Sześć wyzwań pokazuje, jak lód wzmacnia ochłodzenie,
czym jest punkt krytyczny i dlaczego zamarznięta planeta nie wraca do dawnego klimatu przy tym samym świetle.

## Model
- Dwuwymiarowy model bilansu energetycznego na mapie 72 × 36 pikseli (5° × 5°), każdy piksel ma rodzaj powierzchni.
- Ciepło przechodzi tylko przez krawędzie pikseli: co opuszcza jeden piksel, trafia do sąsiada, więc bilans energii
  zamyka się z definicji. Krok czasu jest niejawny, więc model jest stabilny także przy biegunach.
- Ciepło oddawane w kosmos pochodzi z tabeli policzonej wcześniej programem PyRADS (obliczenia linia po linii,
  HITRAN2016, MT_CKD), zależnej od temperatury powierzchni, CO2 i temperatury stratosfery.
- Albedo powierzchni z bazy CERES-SARB, mapa Ziemi z mapy CERES IGBP (NASA Langley).
- Poza zakresem, w którym model jest wiarygodny (np. gdy oceany robią się za gorące), strona zatrzymuje się i to mówi,
  zamiast pokazywać wymyśloną liczbę.
- Źródła liczb modelu: [SOURCES.md](SOURCES.md).

## Uruchomienie
Wystarczy otworzyć `index.html` w przeglądarce: bez instalacji, bez bibliotek, bez serwera. Testy modelu:
`node tests/run-checks.mjs` (Node 22 lub nowszy, kilka minut).

## Licencja
Kod: MIT ([LICENSE](LICENSE)). Teksty (ten plik, `SOURCES.md`, teksty na stronie): CC BY 4.0
(https://creativecommons.org/licenses/by/4.0/). Jak cytować: [CITATION.cff](CITATION.cff).

Autor: Szymon Kłapiński, grudzień 2026.

---

# Paint a planet (English)

**Page (in Polish):** https://szymkas02-coder.github.io/namaluj-planete/

An interactive planet climate model in the browser, for older children and teenagers. You paint the surface (ocean,
forest, desert, tundra, ice), set the star's brightness and distance, the axial tilt, the clouds and CO2, and watch
the climate change. Six challenges show the ice-albedo feedback, tipping points and snowball hysteresis.

The model is a two-dimensional energy balance model on a 5° grid: finite-volume heat transport between pixels (the
energy budget closes by construction), an implicit time step, outgoing longwave radiation from a table computed with
the line-by-line code PyRADS (HITRAN2016, MT_CKD), surface albedos from CERES-SARB and the Earth map from the CERES
IGBP map. Outside its valid range the page stops and says why. Sources of the model's numbers: `SOURCES.md`. Run it by
opening `index.html`; checks: `node tests/run-checks.mjs`. Code MIT, texts CC BY 4.0; cite with `CITATION.cff`.

Author: Szymon Kłapiński, December 2026.
