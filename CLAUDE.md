# Pineta i Maslina: interaktivni 3D model

- `static/index.html` je gotova stranica u jednoj datoteci. `node build.mjs` je kopira u `dist/`.
- `izvor/` se ne objavljuje. Cijene i statusi su u `ponuda.js`, scena u `app.js`, geste u `kretanje.js`, namještaj u `namjestaj.js`, geometrija u `geo.json` (iz `geo.py` i `geo_pineta.py`). Pakiranje: `spakiraj.py` (esbuild, three.js 0.160); putanje treba prilagoditi.
- Skriveno od tražilica: meta robots, `static/_headers`, `static/robots.txt`. Tekst je na hrvatskom.
