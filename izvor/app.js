import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { namjestaj, car as autoL } from './namjestaj.js';
import { Kretanje, spoji } from './kretanje.js';

const $ = id => document.getElementById(id);
const GEO = await (await fetch('geo.json')).json();
const eur = n => n.toLocaleString('hr-HR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
const m2 = n => n.toLocaleString('hr-HR', { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + ' m²';
const cijena = u => u.stan + (u.vrt ? u.vrt[1] : 0);

// ---------- scena (x = istok, y tlocrta = sjever -> -z, metri) ----------
const canvas = $('c'), stage = $('stage'), phone = matchMedia('(max-width:900px)').matches;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .85;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#c9d9e6'); scene.fog = new THREE.Fog('#c9d9e6', 80, 190);
const camera = new THREE.PerspectiveCamera(42, 1, .08, 400);
const controls = new Kretanje(camera, canvas);
{ const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(renderer), .04).texture; }
const hemi = new THREE.HemisphereLight('#e4edf5', '#857a68', .7); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff3df', 2.6); sun.castShadow = true; sun.shadow.mapSize.set(phone ? 2048 : 4096, phone ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 160 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; scene.add(sun, sun.target);
const V = (x, y, z) => new THREE.Vector3(x, z, -y);

let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function tex(draw, s = 256) { const c = document.createElement('canvas'); c.width = c.height = s; draw(c.getContext('2d'), s); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const grain = (base, a, n) => (g, s) => { g.fillStyle = base; g.fillRect(0, 0, s, s); for (let i = 0; i < n; i++) { const w = rnd() > .5 ? 255 : 0; g.fillStyle = `rgba(${w},${w},${w},${rnd() * a})`; g.fillRect(rnd() * s, rnd() * s, 2, 2); } };
const M = o => new THREE.MeshStandardMaterial({ roughness: .85, envMapIntensity: .45, ...o });
const mat = {
  fas: M({ map: tex(grain('#ebe4d5', .06, 5000)) }), cap: M({ color: '#4a4d50' }), ploca: M({ color: '#e5e0d4' }), krov: M({ map: tex(grain('#a3a29c', .2, 9000)) }),
  parket: M({ roughness: .5, map: tex((g, s) => { for (let r = 0; r < 8; r++) { let x = -rnd() * 200; while (x < s) { const L = 180 + rnd() * 160; g.fillStyle = `hsl(${30 + rnd() * 6},40%,${56 + rnd() * 11}%)`; g.fillRect(x, r * s / 8, L, s / 8); g.fillStyle = '#5a401f66'; g.fillRect(x, r * s / 8, 1.5, s / 8); x += L; } g.fillStyle = '#5a401f55'; g.fillRect(0, r * s / 8, s, 1.5); } }, 512) }),
  keramika: M({ roughness: .3, map: tex((g, s) => { grain('#d9d7d2', .05, 3000)(g, s); g.strokeStyle = '#aeaaa2'; g.lineWidth = 2; g.strokeRect(0, 0, s / 2, s / 2); g.strokeRect(s / 2, 0, s / 2, s / 2); g.strokeRect(0, s / 2, s / 2, s / 2); g.strokeRect(s / 2, s / 2, s / 2, s / 2); }) }),
  kamen: M({ roughness: .6, map: tex(grain('#c9c0b0', .12, 9000)) }), okvir: M({ color: '#3d4145', roughness: .5 }), drvo: M({ color: '#855d3d', roughness: .6 }), drvoS: M({ color: '#cbb28c' }), bijelo: M({ color: '#f7f7f4', roughness: .4 }),
  tkan: M({ color: '#7f8791' }), post: M({ color: '#e9e6df' }), plavo: M({ color: '#8fa3b5' }), tamno: M({ color: '#2c2f32', roughness: .4 }), inox: M({ color: '#c8cbcd', metalness: .6, roughness: .3 }),
  staklo: new THREE.MeshStandardMaterial({ color: '#9fbccc', transparent: true, opacity: .32, roughness: .05, metalness: .2, envMapIntensity: 1.3, depthWrite: false }),
  asfalt: M({ map: tex(grain('#64676a', .2, 9000)) }), trava: M({ map: tex((g, s) => { g.fillStyle = '#6d9148'; g.fillRect(0, 0, s, s); for (let i = 0; i < 7000; i++) { g.fillStyle = `hsla(${80 + rnd() * 30},42%,${30 + rnd() * 20}%,.6)`; g.fillRect(rnd() * s, rnd() * s, 1.5, 4); } }) }),
  vrt: M({ color: '#d8f0b8', map: tex((g, s) => { g.fillStyle = '#7fae4e'; g.fillRect(0, 0, s, s); for (let i = 0; i < 7000; i++) { g.fillStyle = `hsla(${85 + rnd() * 25},50%,${36 + rnd() * 18}%,.6)`; g.fillRect(rnd() * s, rnd() * s, 1.5, 4); } }) }),
  tlak: M({ map: tex((g, s) => { g.fillStyle = '#9b958a'; g.fillRect(0, 0, s, s); for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) { g.fillStyle = `hsl(36,9%,${66 + rnd() * 8}%)`; g.fillRect(c * s / 4 + (r % 2) * s / 8 + 1.5, r * s / 8 + 1.5, s / 4 - 3, s / 8 - 3); } }) }),
  crta: M({ color: '#ffffff' }), ziv: M({ color: '#4d7339' }), erta: M({ color: '#8c806c' }), palma: M({ color: '#4c7a35', side: THREE.DoubleSide }), cem: M({ color: '#2f4d2a' }), makadam: M({ color: '#b9ae9a' }), mas: M({ color: '#7d8a66' }), bor: M({ color: '#3b5a36' }), deblo: M({ color: '#5a4632' }), zidic: M({ color: '#d9cdb6' }),
};
mat.stub = mat.parket;
mat.plocice = M({ roughness: .8, map: tex((g, s) => { g.fillStyle = '#8f887c'; g.fillRect(0, 0, s, s); for (let r = 0; r < 4; r++) for (let c = -1; c < 2; c++) { g.fillStyle = `hsl(38,14%,${70 + rnd() * 7}%)`; g.fillRect(c * s + (r % 2) * s / 2 + 1.5, r * s / 4 + 1.5, s - 3, s / 4 - 3); } for (let i = 0; i < 3500; i++) { g.fillStyle = `rgba(80,70,55,${rnd() * .18})`; g.fillRect(rnd() * s, rnd() * s, 2, 2); } }) });
mat.zidpl = M({ roughness: .22, envMapIntensity: .7, map: tex((g, s) => { g.fillStyle = '#c9c5bc'; g.fillRect(0, 0, s, s); for (let r = 0; r < 2; r++) { g.fillStyle = ['#ece9e2', '#e9e5dd'][r]; g.fillRect(1.5, r * s / 2 + 1.5, s - 3, s / 2 - 3); } }) });
const tile = { plocice: 1.1, zidpl: 1.6, fas: 1, parket: .5, keramika: .85, kamen: .7, trava: .3, vrt: .4, tlak: .5, asfalt: .4, krov: .5 };
for (const k in tile) mat[k].map.repeat.set(tile[k], tile[k]);

function add(g, geo, m, sh = true) { const o = new THREE.Mesh(geo, m); o.castShadow = sh; o.receiveShadow = true; g.add(o); return o; }
function box(g, x0, y0, x1, y1, z0, z1, m, sh = true) { const geo = new THREE.BoxGeometry(Math.abs(x1 - x0), z1 - z0, Math.abs(y1 - y0)); const o = add(g, geo, m, sh); o.position.copy(V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); return o; }
const shp = (p, h = []) => { const s = new THREE.Shape(p.map(q => new THREE.Vector2(...q))); h.forEach(k => s.holes.push(new THREE.Path(k.map(q => new THREE.Vector2(...q))))); return s; };
function ext(g, [p, h], z0, z1, m, sh = true) { const geo = new THREE.ExtrudeGeometry(shp(p, h), { depth: z1 - z0, bevelEnabled: false }); geo.rotateX(-Math.PI / 2); geo.translate(0, z0, 0); return add(g, geo, m, sh); }
function flat(g, p, z, m, h = []) { const geo = new THREE.ShapeGeometry(shp(p, h)); geo.rotateX(-Math.PI / 2); geo.translate(0, z, 0); return add(g, geo, m, false); }
const rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
const inP = (x, y, p) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, d] = p[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) r = !r; } return r; };
const inPoly = (x, y, [p, h]) => inP(x, y, p) && !h.some(k => inP(x, y, k));
function text(g, lines, x, y, z, w, flatOn) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 176; const q = c.getContext('2d');
  if (!flatOn) { q.fillStyle = 'rgba(255,253,248,.9)'; q.beginPath(); (q.roundRect || q.rect).call(q, 4, 4, 504, 168, 24); q.fill(); }
  q.textAlign = 'center'; q.fillStyle = flatOn ? '#fff' : '#1b1d1f'; q.font = `800 ${flatOn ? 130 : 66}px Archivo,sans-serif`; q.fillText(lines[0], 256, flatOn ? 135 : 74, 480);
  if (lines[1]) { q.font = '600 56px Archivo,sans-serif'; q.fillStyle = '#b0301b'; q.fillText(lines[1], 256, 142, 480); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (flatOn) { const geo = new THREE.PlaneGeometry(w, w * .344); geo.rotateX(-Math.PI / 2); const o = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); o.position.copy(V(x, y, z)); g.add(o); return o; }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.scale.set(w, w * .344, 1); s.position.copy(V(x, y, z)); s.renderOrder = 10; g.add(s); return s;
}

// ---------- elementi ----------
function opening(g, o, z) {
  const [x0, y0, x1, y1] = o.b, hor = o.h, mid = hor ? (y0 + y1) / 2 : (x0 + x1) / 2, a = hor ? x0 : y0, b = hor ? x1 : y1, s = z + o.s, e = z + o.e;
  const bar = (p, q, r, t, d, m, sh) => hor ? box(g, p, mid - d, q, mid + d, r, t, m, sh) : box(g, mid - d, p, mid + d, q, r, t, m, sh);
  if (o.f) { const zap = hor ? o.b[1] < 3 : o.b[0] < 7, q = hor ? (zap ? y0 : y1) : (zap ? x0 : x1), g1 = (p, w, r, t) => hor ? box(g, p, q - .012, w, q + .012, r, t, mat.erta) : box(g, q - .012, p, q + .012, w, r, t, mat.erta); g1(a - .2, a, s - .2, e + .2); g1(b, b + .2, s - .2, e + .2); g1(a, b, s - .2, s); g1(a, b, e, e + .2); }
  if (o.t === 'U') { bar(a, a + .05, s, e, .05, mat.okvir); bar(b - .05, b, s, e, .05, mat.okvir); bar(a, b, e - .05, e, .05, mat.okvir); const m = a + .58; bar(m - .03, m + .03, s, e, .05, mat.okvir); bar(a, m, s, e, .008, mat.staklo, false); bar(m, b - .05, s, e - .05, .035, mat.drvo); bar(m + .1, m + .13, s + .7, s + 1.7, .08, mat.inox); }
  else if (o.t[0] === 'g' || o.t === 'G') { const f = .055; bar(a, a + f, s, e, .04, mat.okvir); bar(b - f, b, s, e, .04, mat.okvir); bar(a, b, s, s + f, .04, mat.okvir); bar(a, b, e - f, e, .04, mat.okvir); bar(a, b, s, e, .008, mat.staklo, false); if (o.t === 'g') { bar(a, b, z + .94, z + 1, .04, mat.okvir); const m = (a + b) / 2; bar(m - .035, m + .035, z + 1, e, .04, mat.okvir); } if (o.t === 'G') bar(a + .55, a + .61, s, e, .04, mat.okvir); }
  else if ('wkst'.includes(o.t)) {
    const f = .055; bar(a, a + f, s, e, .04, mat.okvir); bar(b - f, b, s, e, .04, mat.okvir); bar(a, b, s, s + f, .04, mat.okvir); bar(a, b, e - f, e, .04, mat.okvir);
    if (b - a > 1.05) bar((a + b) / 2 - .035, (a + b) / 2 + .035, s, e, .04, mat.okvir);
    bar(a, b, s, e, .008, mat.staklo, false); if (o.t === 'w' || o.t === 'k') bar(a - .04, b + .04, s - .03, s, (hor ? y1 - y0 : x1 - x0) / 2 + .03, mat.ploca);
  } else if (o.t === 'u') { bar(a, b, z, e, .035, mat.drvo); bar(a + .12, a + .16, z + 1, z + 1.12, .07, mat.inox); }
  else if (o.t === 'v') { const p = new THREE.Group(); p.position.copy(hor ? V(a, mid, z) : V(mid, a, z)); const w = b - a; const l = add(p, new THREE.BoxGeometry(w, 2.05, .04), mat.drvoS); l.position.set(w / 2, 1.03, 0); p.rotation.y = (hor ? 0 : Math.PI / 2) + 1.45; g.add(p); }
}
function rail(g, x0, y0, x1, y1, z) { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L / .12)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; box(g, x - .009, y - .009, x + .009, y + .009, z, z + 1, mat.okvir, false); } box(g, x0 - .025, y0 - .025, x1 + .025, y1 + .025, z + 1, z + 1.045, mat.okvir); }
function stairs(g, s, z, H) {
  if (s.t === 'T') { const n = s.s.length, h = H / (n + 1); s.s.forEach((p, i) => ext(g, [p, []], z + Math.max(0, h * (i + 1) - .22), z + h * (i + 1), mat.kamen)); return; }
  const [x0, y0, x1, y1] = s.b;
  if (s.t === 'I') { const n = 16, w = x1 - x0; for (let i = 0; i < n; i++) { const a = s.up === '+x' ? x0 + w * i / n : x1 - w * (i + 1) / n; box(g, a, y0, a + w / n, y1, z + Math.max(0, H * (i + 1) / n - .3), z + H * (i + 1) / n, mat.kamen); } return; }
  const n = 8, h = H / (2 * n + 2), mir = v => s.f ? y0 + y1 - v : v, P = (u0, u1, q0, q1, a, b, v0 = Math.min(mir(q0), mir(q1)), v1 = Math.max(mir(q0), mir(q1))) => s.ax === 'y' ? box(g, u0, v0, u1, v1, a, b, mat.kamen) : box(g, v0, u0, v1, u1, a, b, mat.kamen);
  const [u0, u1, v0] = s.ax === 'y' ? [x0, x1, y0] : [y0, y1, x0], um = (u0 + u1) / 2, top = v0 + s.s + s.r;
  for (let i = 0; i < n; i++) { const t = s.r / n; P(um + .05, u1, top - t * (i + 1), top - t * i, z + Math.max(0, h * (i + 1) - .28), z + h * (i + 1)); P(u0, um - .05, v0 + s.s + t * i, v0 + s.s + t * (i + 1), z + H / 2 + h * (i + 1) - .28, z + H / 2 + h * (i + 1)); }
  P(u0, u1, v0, v0 + s.s, z + H / 2 - .18, z + H / 2);
}
// stari zapis namještaja (Maslina) -> komadi iz Lovežice
const star = ([t, a, b, c, d, r]) => { const R = { 0: 180, 90: 90, 180: 0, 270: 270 }[r], T = { krevet: 'krevet2' }[t] || t; let [x0, y0, x1, y1] = [a, b, c, d].map(v => v * 100); if (t === 'tv') { if (R === 0) y1 = y0 + 38; if (R === 180) y0 = y1 - 38; if (R === 90) x1 = x0 + 38; if (R === 270) x0 = x1 - 38; } const len = Math.max(x1 - x0, y1 - y0); return [T, x0, y0, x1 - x0, y1 - y0, R, t === 'stol' ? { stolice: 4 } : t === 'tv' ? { tvw: Math.min(188, Math.max(120, len - 4)) } : undefined]; };
function furn(g, [t, x0, y0, x1, y1, r], z) { // r: strana na koju gleda 0=jug 90=istok 180=sjever 270=zapad
  const p = new THREE.Group(); p.position.copy(V((x0 + x1) / 2, (y0 + y1) / 2, z)); const side = r === 90 || r === 270; const W = side ? y1 - y0 : x1 - x0, D = side ? x1 - x0 : y1 - y0; p.rotation.y = r * Math.PI / 180; g.add(p);
  const b = (a, c, d, e, h0, h1, m) => { const o = add(p, new THREE.BoxGeometry(c - a, h1 - h0, e - d), m); o.position.set((a + c) / 2, (h0 + h1) / 2, (d + e) / 2); return o; }; // leđa = -D/2
  const w = W / 2, d = D / 2;
  if (t === 'krevet') { b(-w, w, -d, d, .1, .32, mat.drvoS); b(-w + .02, w - .02, -d + .06, d - .02, .32, .52, mat.bijelo); b(-w, w, -d + .65, d, .5, .57, mat.plavo); b(-w, w, -d, -d + .06, .1, 1, mat.drvo); b(-w + .1, -.06, -d + .12, -d + .5, .52, .64, mat.post); b(.06, w - .1, -d + .12, -d + .5, .52, .64, mat.post); }
  else if (t === 'kauc') { b(-w, w, -d, d, .1, .42, mat.tkan); b(-w, w, -d, -d + .2, .42, .8, mat.tkan); b(-w, -w + .16, -d, d, .42, .6, mat.tkan); b(w - .16, w, -d, d, .42, .6, mat.tkan); }
  else if (t === 'kuhinja') { b(-w, w, -d, d, .08, .87, mat.bijelo); b(-w, w, -d, d + .02, .87, .91, mat.drvoS); b(-w, -w + .6, -d, d, .1, 2.1, mat.inox); b(-w + .95, -w + 1.5, -d + .06, d - .08, .905, .925, mat.tamno); }
  else if (t === 'stol') { b(-w, w, -d, d, .72, .76, mat.drvoS); for (const i of [-1, 1]) for (const j of [-1, 1]) b(i * (w - .05) - .025, i * (w - .05) + .025, j * (d - .05) - .025, j * (d - .05) + .025, 0, .72, mat.drvo); const lng = d > w; for (const i of [-1, 1]) for (const j of [-.25, .25]) { const cx = lng ? i * (w + .16) : j * W, cz = lng ? j * D : i * (d + .16); b(cx - .2, cx + .2, cz - .2, cz + .2, .42, .46, mat.tamno); lng ? b(cx + i * .17 - .02, cx + i * .17 + .02, cz - .2, cz + .2, .46, .85, mat.tamno) : b(cx - .2, cx + .2, cz + i * .17 - .02, cz + i * .17 + .02, .46, .85, mat.tamno); } }
  else if (t === 'ormar') { b(-w, w, -d, d, 0, 2.3, mat.bijelo); const n = Math.max(2, Math.round(W / .6)); for (let i = 1; i < n; i++) b(-w + W * i / n - .006, -w + W * i / n + .006, d, d + .006, .05, 2.25, mat.tkan); }
  else if (t === 'tv') { b(-w, w, -d, d, .95, 1.6, mat.tamno); }
  else if (t === 'tus') { b(-w, w, -d, d, 0, .05, mat.bijelo); b(-w, w, d - .012, d, .05, 2, mat.staklo).castShadow = false; }
  else if (t === 'wc') { b(-.18, .18, -d, -d + .17, .3, .95, mat.bijelo); b(-.18, .18, -d + .1, d, .12, .42, mat.bijelo); }
  else if (t === 'umivaonik') { b(-w, w, -d, d, .45, .83, mat.drvoS); b(-w, w, -d, d, .83, .88, mat.bijelo); b(-w + .05, w - .05, -d - .01, -d + .02, 1.15, 1.85, mat.inox); }
  else if (t === 'perilica') { b(-w, w, -d, d, 0, .85, mat.bijelo); const o = add(p, new THREE.CylinderGeometry(.17, .17, .02, 24), mat.tamno); o.rotation.x = Math.PI / 2; o.position.set(0, .45, d + .01); }
}
function car(g, x, y, rot, col) { const p = new THREE.Group(); p.position.copy(V(x, y, .06)); p.rotation.y = rot; g.add(p); const m = M({ color: col, roughness: .35, metalness: .3 });
  const prof = [[-2.1, .3], [2.1, .3], [2.1, .72], [1.2, .86], [.55, 1.36], [-1.05, 1.4], [-1.8, .95], [-2.1, .85]]; const geo = new THREE.ExtrudeGeometry(shp(prof), { depth: 1.6, bevelEnabled: true, bevelSize: .06, bevelThickness: .08, bevelSegments: 2 }); geo.translate(0, 0, -.8); add(p, geo, m);
  const gl = new THREE.ExtrudeGeometry(shp([[1.05, .9], [.5, 1.31], [-1, 1.34], [-1.55, .95]]), { depth: 1.79, bevelEnabled: false }); gl.translate(0, 0, -.895); add(p, gl, mat.tamno, false);
  for (const i of [-1.3, 1.3]) for (const j of [-.8, .8]) { const o = add(p, new THREE.CylinderGeometry(.32, .32, .2, 20), mat.tamno); o.rotation.x = Math.PI / 2; o.position.set(i, .32, j); } }
function blob(r) { const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.abs(Math.sin(p.getX(i) * 12.9 / r + p.getY(i) * 78.2 / r + p.getZ(i) * 37.7 / r)), k = .86 + a * .26; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); return g; }
function tree(g, x, y, k = 'o', s = 1) { const pine = k === 'p', h = pine ? 5.2 * s : 1.7 * s; const t = add(g, new THREE.CylinderGeometry(.1 * s, .18 * s, h, 7), mat.deblo); t.position.copy(V(x, y, h / 2)); for (let i = 0; i < 6; i++) { const o = add(g, blob((pine ? 1.4 : .85) * s), pine ? mat.bor : mat.mas), a = i * 1.05; if (pine) o.scale.y = .5; o.position.copy(V(x + Math.cos(a) * (pine ? 1.5 : .7) * s, y + Math.sin(a) * (pine ? 1.5 : .7) * s, h + (pine ? .2 : .5) + (i % 3) * .3)); } }
function hedge(g, x0, y0, x1, y1) { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.round(L / .55); for (let i = 0; i <= n; i++) { const o = add(g, blob(.42), mat.ziv); o.scale.y = 1.25; o.position.copy(V(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, .45)); } }
function parking(g, x, y, n, w, d) { flat(g, rect(x, y, x + n * w, y + d), .05, mat.asfalt); }

const ZEL = new THREE.MeshBasicMaterial({ color: '#19c25a', transparent: true, opacity: .5, depthWrite: false }), ZELP = new THREE.MeshBasicMaterial({ color: '#19c25a', transparent: true, opacity: .42, depthWrite: false });
// ---------- zgrade ----------
const PROJ = {};
function building(P, levels, H, opt = {}) {
  levels.forEach((L, k) => {
    const g = P.lv[k], z = opt.Z ? opt.Z[k] : P.z0 + k * H, th = opt.T ? opt.T[k] : k ? .35 : .25, HH = opt.Z ? opt.Z[k + 1] - z : H; const F = { z, L, g }; P.floors.push({ k, ...F });
    L.slab.forEach(p => ext(g, p, z - th, z - .001, [mat.ploca, opt.Z ? mat.fas : mat.ploca]));
    for (const [a, b, ps] of L.layers) ps.forEach(p => ext(g, p, z + a, z + b, [mat.cap, mat.fas]));
    if (!(opt.terr && k === levels.length - 1)) L.slab.forEach(() => 0);
    L.rooms.forEach(r => { if (r.n === 'Stubište' || /unutarnje stub/i.test(r.n) || (k && /hodnik i stub/i.test(r.n))) return; flat(g, r.p, z + .012, mat[r.m] || mat.parket); });
    L.ops.forEach(o => { opening(g, o, z); if (o.t === 'o') { const [a, b, c, d] = o.b; o.h ? rail(g, a, (b + d) / 2, c, (b + d) / 2, z) : rail(g, (a + c) / 2, b, (a + c) / 2, d, z); } });
    (L.stairs || []).forEach(s => stairs(g, s, z, HH));
    (L.plo || []).forEach(([a, b, ps]) => ps.forEach(p => ext(g, p, z + a, z + b, mat.zidpl, false)));
    if (!opt.Z) namjestaj(L.furn.map(star), P.fur[k], z);
    L.rooms.forEach(r => text(P.lbl[k], [r.n.replace('Kuhinja, blagovaonica, dnevni boravak', 'Dnevni i kuhinja'), m2(r.a)], r.c[0], r.c[1], z + .9, r.a > 9 ? 2.1 : 1.5));
    for (const u in L.units) { const U = P.cfg.stanovi.find(s => s.id === u); const m = ZEL;
      L.units[u].forEach(p => { const o = ext(P.col[k], p, z - .06, z + Math.min(HH, 3) - .07, m, false); o.userData.u = u; o.receiveShadow = false; o.renderOrder = 5; (P.shell[u] ||= []).push(o); });
      const flr = ZELP; L.rooms.filter(r => r.u === u).forEach(r => { const o = flat(P.tint[k], r.p, z + .03, flr); o.userData.u = u; });
      const c = L.rooms.filter(r => r.u === u).sort((a, b) => b.a - a.a)[0]; const bb = new THREE.Box3().setFromPoints(L.units[u].flatMap(p => p[0].map(q => V(q[0], q[1], z + 1.4)))); (P.at[u] ||= {})[k] = bb.getCenter(new THREE.Vector3()); (P.start[u] ||= []).push({ k, x: c.c[0], y: c.c[1], z }); }
  });
}
function roof(P, fp, z, para = .45) { ext(P.roof, [fp, []], z - .35, z, mat.ploca); flat(P.roof, fp, z + .01, mat.krov); const inn = shrink(fp, .22); ext(P.roof, [fp, [inn]], z, z + para, mat.fas); }
function shrink(p, d) { const c = p.length; let s = 0; for (let i = 0; i < c; i++) { const [a, b] = p[i], [e, f] = p[(i + 1) % c]; s += a * f - e * b; } const q = s > 0 ? 1 : -1; return p.map((b, i) => { const a = p[(i + c - 1) % c], e = p[(i + 1) % c]; const n = (u, v) => { const L = Math.hypot(v[0] - u[0], v[1] - u[1]); return [-(v[1] - u[1]) / L * q, (v[0] - u[0]) / L * q]; }; const n1 = n(a, b), n2 = n(b, e), k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]); return [b[0] + (n1[0] + n2[0]) * k, b[1] + (n1[1] + n2[1]) * k]; }); }
function mk(id) {
  const P = { id, cfg: PONUDA[id], root: new THREE.Group(), lv: [], fur: [], lbl: [], col: [], tint: [], floors: [], shell: {}, at: {}, start: {}, z0: .15 };
  for (let k = 0; k < 3; k++) { const g = new THREE.Group(); P.lv.push(g); P.root.add(g); for (const n of ['fur', 'lbl', 'col', 'tint']) { const q = new THREE.Group(); P[n].push(q); g.add(q); } }
  P.roof = new THREE.Group(); P.site = new THREE.Group(); P.root.add(P.roof, P.site); scene.add(P.root); return P;
}
const lineBox = (g, x, y, n, w, d, start, lab) => { flat(g, rect(x, y, x + n * w, y + d), .055, mat.asfalt); for (let i = 0; i <= n; i++) flat(g, rect(x + i * w - .05, y, x + i * w + .05, y + d), .065, mat.crta); for (let i = 0; i < n; i++) text(g, [lab + (start + i)], x + (i + .5) * w, y + d / 2, .08, 1.9, true); };

function palm(g, x, y, z, h = 2.6) { const t = add(g, new THREE.CylinderGeometry(.09, .14, h, 8), mat.deblo); t.position.copy(V(x, y, z + h / 2)); for (let i = 0; i < 13; i++) { const geo = new THREE.PlaneGeometry(.42, 1.25, 1, 4), p = geo.attributes.position; for (let k = 0; k < p.count; k++) { const u = (p.getY(k) + .625) / 1.25; p.setXYZ(k, p.getX(k) * (.35 + u * .9 - u * u * .5), .25 * u - .75 * u * u, u * 1.2); } geo.computeVertexNormals(); const o = add(g, geo, mat.palma); o.rotation.order = 'YXZ'; o.rotation.y = i * 2.4; o.rotation.x = -.35 + (i % 3) * .3; o.position.copy(V(x, y, z + h)); } }
function cypress(g, x, y, z, h = 4) { const o = add(g, blob(.55), mat.cem); o.scale.y = h / 1.15; o.position.copy(V(x, y, z + h / 2 + .2)); }
function pine(g, x, y, z, s = 1) { const q = new THREE.Group(); q.position.y = z; g.add(q); tree(q, x, y, 'p', s); }

// Pineta po glavnim projektima OK-1031/25 i OK-1030/25. x uz os zgrada (JI), y okomito (SI), z = m n.v. - 20,1
function makePineta() {
  const P = mk('pineta'), G = GEO.pineta, s = P.site; P.z0 = 0; P.rot = 32.27;
  // kote iz presjeka: Jug ±0,00 = 20,6 m n.v.; Sjever ±0,00 = 20,1 m n.v.
  const JZ = [.5, 3.43, 6.45, 9.5], SZ = [0, 2.93, 5.86, 8.79]; P.Zcut = [.25, 3.2, 6.2];
  building(P, G.jug, 0, { terr: 1, Z: JZ, T: [.4, .33, .42] }); building(P, G.sjever, 0, { Z: SZ, T: [.4, .33, .33] });
  // Jug: stubišna kućica do +9,31 i zid uz među visine 2,83 m
  const zt = JZ[2], kuc = rect(5.9, 1.3, 8.8, 6.8), kuci = rect(6.15, 1.55, 8.55, 6.55);
  ext(P.roof, [kuc, []], .5 + 8.41, .5 + 8.81, mat.fas); ext(P.roof, [kuc, [kuci]], .5 + 8.81, .5 + 9.31, mat.fas); flat(P.roof, kuci, .5 + 8.82, mat.krov);
  for (const [a, b] of [[0, 5.9], [8.8, 14.7]]) box(P.lv[2], a, 6.4, b, 6.8, zt, .5 + 8.84, mat.fas);
  // balkoni 2,20 x 0,50 i staklena nadstrešnica ulaza
  const zb = JZ[1]; for (const a of [3.25, 9.25]) { box(P.lv[1], a, -.5, a + 2.2, 0, zb - .33, zb, mat.fas); rail(P.lv[1], a + .03, -.47, a + 2.17, -.47, zb); rail(P.lv[1], a + .03, -.47, a + .03, 0, zb); rail(P.lv[1], a + 2.17, -.47, a + 2.17, 0, zb); }
  box(P.lv[1], 6.35, 0, 8.35, 1.3, zb - .18, zb - .13, mat.staklo, false);
  // krovne terase: ograda, pergola 2,95 x 5,00, žardinjere, namještaj
  for (const t of G.jug[2].terr) {
    const [a, b, c, d] = t.b, L = t.id === 'T2', X = v => L ? v : 14.7 - v, g = P.lv[2], f = P.fur[2];
    const bx = (g, p, q, w, h, z0, z1, m) => box(g, Math.min(X(p), X(w)), q, Math.max(X(p), X(w)), h, z0, z1, m);
    const pol = L ? [[a, b], [6.35, b], [6.35, 1.3], [5.9, 1.3], [5.9, d], [a, d]] : [[8.35, b], [c, b], [c, d], [8.8, d], [8.8, 1.3], [8.35, 1.3]]; flat(g, pol, zt + .012, mat.plocice);
    const o = flat(P.tint[2], pol, zt + .03, ZELP); o.userData.u = L ? 'J4' : 'J3';
    rail(g, X(.03), .03, X(.03), 6.4, zt); rail(g, Math.min(X(.03), X(5.55)), .03, Math.max(X(.03), X(5.55)), .03, zt); rail(g, X(6.32), .03, X(6.32), 1.3, zt);
    for (const [p, q, w, h] of [[2.55, .06, 3.35, 2.05], [5.55, .06, 6.3, 1.28]]) { bx(g, p, q, w, h, zt, zt + .6, mat.fas); const n = h > 1.5 ? 3 : 2; for (let i = 0; i < n; i++) { const o2 = add(g, blob(.36), mat.ziv); o2.position.copy(V(X((p + w) / 2), q + (h - q) * (i + .5) / n, zt + .82)); } }
    const y0 = 1.4, y1 = 6.4; bx(f, 2.95, y0, 3.03, y0 + .08, zt, zt + 2.35, mat.okvir); bx(f, 2.95, y0, 3.03, y1, zt + 2.27, zt + 2.35, mat.okvir); bx(f, 2.95, y0, 5.9, y0 + .08, zt + 2.27, zt + 2.35, mat.okvir); for (let y = y0 + .3; y < y1; y += .3) bx(f, 3, y, 5.9, y + .05, zt + 2.29, zt + 2.34, mat.okvir);
    const tx = X(4.3); furn(f, ['stol', tx - .5, 4.75, tx + .5, 5.35, 0], zt); furn(f, ['kauc', tx - .65, 5.6, tx + .65, 6.25, 0], zt); namjestaj([['lezaljka', X(.95) * 100 - 32, 90, 64, 190, 0]], f, zt);
  }
  // Sjever: krov +8,88, atika +9,44, konzolne terase, greda ulaza, vertikalna stijena stubišta
  const [ox, oy] = G.off, SR = G.sroof, q = (g, a, b, c, d, z0, z1, m, sh) => box(g, ox + a, oy + b, ox + c, oy + d, z0, z1, m, sh);
  ext(P.roof, [SR, []], 8.46, 8.88, mat.fas); flat(P.roof, SR, 8.89, mat.krov); ext(P.roof, [SR, [shrink(SR, .4)]], 8.88, 9.44, mat.fas);
  for (const k of [1, 2]) { rail(P.lv[k], ox + 10.97, oy + 3.5, ox + 10.97, oy + 5.57, SZ[k]); rail(P.lv[k], ox + 9.75, oy + 5.57, ox + 10.97, oy + 5.57, SZ[k]); q(P.lv[k], -.012, 1, .02, 1.85, SZ[k] - .33, SZ[k] + .02, mat.okvir); }
  q(P.lv[2], .35, 6.25, 2.35, 6.5, SZ[2] + 2.4, SZ[2] + 2.6, mat.fas); q(P.lv[2], 0, 5.2, .25, 6.15, SZ[2] + 2.4, SZ[2] + 2.6, mat.fas);
  // ---- uređenje: raspored po tlocrtu projekta, komadi i veliki L-kauč s TV komodom kao u Lovežici
  const jugStan = kat => [['L', 598, 37, 192, 92, 90, { lez: 90, dub: kat ? 75 : 95 }], ['tv', 296, 37, 38, 146, 90, { tvw: 144 }], ['stolic', 372, kat ? 150 : 150, 50, 62, 0, { pad: 28 }],
    ['kuhinja', 337, 585, 203, 60, 180], ['kuhinja', 540, 556, 60, 89, 270], ['hladnjak', 538, 492, 62, 62, 270], ['ormar', 560, 352, 40, 118, 270], ['stol', 337, 385, 110, 80, 0, { cs: [[343, 339, 0], [398, 339, 0], [451, 403, 270]] }],
    ['krevet2', 100, 444, 160, 200, 180], ['nocni', 50, 602, 44, 42, 180], ['nocni', 268, 602, 44, 42, 180], ['ormar', 37, 296, 181, 60, 0], ['klima', 577, 95, 21, 82, 270], ['klima', 303, 500, 21, 80, 270],
    ['tus', 207, 37, 77, 136, 270], ['perilica', 37, 166, 60, 57, 90], ['perilica', 37, 225, 60, 57, 90], ['wc', 37, 88, 52, 42, 90], ['umivaonik', 118, 37, 66, 45, 0], ['ljestve', 120, 275, 50, 8, 180]];
  for (const k of [0, 1]) { const a = new THREE.Group(), b = new THREE.Group(); namjestaj(jugStan(k), a, JZ[k]); namjestaj(jugStan(k), b, JZ[k]); b.scale.x = -1; b.position.x = 14.7; P.fur[k].add(a, b); }
  const sjStan = [['L', 648, 613, 270, 96, 180, { lez: 96, dub: 78, zrc: 1 }], ['tv', 598, 327, 326, 42, 0, { tvw: 221 }], ['stolic', 768, 425, 110, 55, 0, { pad: 40 }], ['klima', 715, 326, 90, 21, 0],
    ['kuhinja', 332, 553, 258, 60, 180], ['kuhinja', 272, 528, 60, 86, 90], ['hladnjak', 272, 465, 62, 62, 90], ['stol', 511, 432, 80, 118, 0, { cs: [[594, 436, 270], [594, 492, 270], [463, 466, 90], [529, 385, 0]] }], ['ormar', 302, 287, 126, 38, 0],
    ['krevet2', 820, 37, 162, 200, 0], ['nocni', 768, 37, 45, 42, 0], ['nocni', 989, 37, 45, 42, 0], ['ormar', 622, 37, 60, 174, 90], ['klima', 720, 293, 82, 21, 180],
    ['tus', 302, 197, 126, 77, 180], ['wc', 302, 120, 54, 42, 90], ['umivaonik', 372, 37, 76, 46, 0], ['perilica', 548, 39, 60, 57, 270], ['perilica', 548, 99, 60, 57, 270], ['ljestve', 542, 186, 52, 8, 180],
    ['stolica_vrt', 1000, 358, 46, 46, 0], ['stolica_vrt', 1000, 508, 46, 46, 180], ['stolic_vrt', 1000, 434, 44, 44, 0]];
  for (const k of [0, 1, 2]) { const a = new THREE.Group(); a.position.set(G.off[0], 0, -G.off[1]); namjestaj(sjStan, a, SZ[k]); P.fur[k].add(a); }
  // ---- teren: interpolacija geodetskih kota; čestice su pojednostavljene u ravne plohe
  const K = G.kote, idw = (x, y) => { let a = 0, b = 0; for (const [u, v, z] of K) { const w = 1 / ((x - u) ** 2 + (y - v) ** 2 + 4) ** 1.5; a += w * z; b += w; } return a / b; };
  const JP = [[-6.46, -3.98], [24.24, -3.98], [24.19, 3.35], [19.78, 6.82], [-6.46, 6.82]], SP = [[-6.44, 6.82], [19.78, 6.82], [-5.52, 26.67], [-6.42, 25.5]], jz = .4, sz = -.1;
  { const N = 110, geo = new THREE.PlaneGeometry(130, 130, N, N); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 6, y = -p.getZ(i) + 10; let z = idw(x, y) - .05; if (inP(x, y, JP)) z = Math.min(z, jz - .3); if (inP(x, y, SP)) z = Math.min(z, sz - .3); p.setXYZ(i, x, z, -y); } geo.computeVertexNormals(); add(s, geo, mat.trava, false); }
  const strip = (A, B, up, m) => { const pos = [], uv = [], ix = [], n = 90, w = 6, at = (L, t) => { const i = Math.min(L.length - 2, Math.floor(t * (L.length - 1))), f = t * (L.length - 1) - i; return [L[i][0] + (L[i + 1][0] - L[i][0]) * f, L[i][1] + (L[i + 1][1] - L[i][1]) * f]; };
    for (let i = 0; i <= n; i++) for (let j = 0; j <= w; j++) { const a = at(A, i / n), b = at(B, i / n), x = a[0] + (b[0] - a[0]) * j / w, y = a[1] + (b[1] - a[1]) * j / w; pos.push(x, idw(x, y) + up, -y); uv.push(x, y); if (i && j) { const e = i * (w + 1) + j, d = e - w - 1; ix.push(d - 1, e, d, d - 1, e - 1, e); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ix); geo.computeVertexNormals(); const nn = geo.attributes.normal; if (nn.getY(10) < 0) for (let i = 0; i < nn.count; i++) nn.setXYZ(i, -nn.getX(i), -nn.getY(i), -nn.getZ(i)); const mm = m.clone(); mm.side = THREE.DoubleSide; mm.onBeforeCompile = () => { }; if (nn.getY(10) > 0) { const idx = geo.index; const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), pp = geo.attributes.position; a.fromBufferAttribute(pp, idx.getX(0)); b.fromBufferAttribute(pp, idx.getX(1)); c.fromBufferAttribute(pp, idx.getX(2)); if (b.sub(a).cross(c.sub(a)).y < 0) for (let i = 0; i < idx.count; i += 3) { const t = idx.getX(i); idx.setX(i, idx.getX(i + 1)); idx.setX(i + 1, t); } } add(s, geo, mm, false); };
  strip([[-45, 58], [-4.22, 28.36], [5.71, 21.22], [19.96, 10.95], [31.69, 2.41], [58, -17]], [[-38, 63], [0, 33.9], [10.2, 26.62], [24, 16.7], [35.5, 8.3], [62, -11]], .1, mat.asfalt); // asfalt, k.č. 449
  strip([[-47.5, 56], [-6.62, 28.19], [4.34, 20.28], [19.98, 8.94], [30.83, 1.18], [57, -18.2]], [[-45, 58], [-4.22, 28.36], [5.71, 21.22], [19.96, 10.95], [31.69, 2.41], [58, -17]], .16, mat.tlak); // nogostup
  strip([[-12.4, -30], [-12.4, -10], [-12.6, 4], [-12.75, 16.3], [-12.9, 24], [-12, 32]], [[-7.4, -30], [-7.4, -10], [-6.5, 4], [-6.5, 16.3], [-6.5, 24], [-6.4, 28.2]], .07, mat.makadam); // Štinjanska cesta (makadam)
  ext(s, [JP, []], -1.3, jz, [mat.tlak, mat.zidic]); ext(s, [SP, []], -1.6, sz, [mat.tlak, mat.zidic]);
  const gr = (z, p, u) => { const o = flat(s, p, z + .015, mat.vrt); if (u) { o.userData.u = u; (P.gard ||= []).push(o); } return o; };
  const arc = (x, y, R, a0, a1) => Array.from({ length: 7 }, (_, i) => { const a = (a0 + (a1 - a0) * i / 6) * Math.PI / 180; return [x + R * Math.cos(a), y + R * Math.sin(a)]; });
  gr(jz, [[-6.25, .4], [-6.01, .4], [-6.01, 5.4], [-1, 5.4], ...arc(0, 0, 1, 180, 270), ...arc(5.4, 0, 1, 270, 360), [0, 0], [0, 6.8], [-6.25, 6.8]]);
  gr(jz, [...arc(9.3, 0, 1, 180, 270), ...arc(14.79, 0, 1, 270, 360), [15.79, 5.44], [20.8, 5.44], [19.44, 6.8], [14.7, 6.8], [14.7, 0]]);
  gr(jz, [...arc(22.95, .44, 2.15, 180, 262), [22.95, -3.8], [24.04, -3.8], [23.99, 3.26], [20.95, 5.6], [20.8, 5.44]]);
  // vrt uz Stan 1 (Sjever) i ostalo zelenilo
  gr(sz, [[2.97, 13.85], [2.97, 19.6], [19.2, 7.02], [8.03, 7.02], [8.03, 12.42], [6.63, 12.42], [6.63, 13.32], [6.63, 13.85]], 'S1'); gr(sz, [[-3.5, 19.47], [2.97, 19.45], [2.97, 19.6], [-3.5, 24.6]]); gr(sz, [[-3.75, 7.02], [-3.12, 7.02], [-3.12, 11.1], [-3.75, 10.7]]); gr(sz, [[-6.2, 24.55], [-3.55, 24.55], [-5.5, 26.2], [-6.2, 25.6]]);
  flat(s, rect(6.63, 10.32, 7.88, 12.42), sz + .03, mat.plocice);
  const line = (x0, y0, x1, y1, z) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), n = [-dy / L * .05, dx / L * .05]; flat(s, [[x0 - n[0], y0 - n[1]], [x1 - n[0], y1 - n[1]], [x1 + n[0], y1 + n[1]], [x0 + n[0], y0 + n[1]]], z + .02, mat.crta); };
  const pm = (z, a, b, c, d, n) => { for (const e of [[a, b, c, b], [a, d, c, d], [a, b, a, d], [c, b, c, d]]) line(...e, z); text(s, ['PM ' + n], (a + c) / 2, (b + d) / 2, z + .035, 1.8, true); };
  pm(jz, -6.01, .4, -3.5, 5.4, 1); pm(jz, -3.5, .4, -1, 5.4, 2); pm(jz, 15.79, .44, 18.29, 5.44, 3); pm(jz, 18.29, .44, 20.8, 5.44, 4); pm(sz, -5.98, 19.47, -3.5, 24.47, 5); pm(sz, -2.03, 16.9, 2.97, 19.4, 6); pm(sz, -2.03, 14.4, 2.97, 16.9, 7);
  // ogradni zidovi 1,30 m, kolni ulazi 4,20 i 4,40 m
  const wall = (p, z, h = 1.3) => { for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], L = Math.hypot(c - a, d - b), n = [-(d - b) / L * .1, (c - a) / L * .1]; ext(s, [[[a - n[0], b - n[1]], [c - n[0], d - n[1]], [c + n[0], d + n[1]], [a + n[0], b + n[1]]], []], z - .6, z + h, mat.zidic); } };
  wall([[-6.36, -3.88], [24.14, -3.88], [24.09, 3.3], [19.7, 6.75]], jz); wall([[-6.36, .39], [-6.36, 6.8]], jz); wall([[-6.34, 6.85], [-6.34, 13.87]], sz); wall([[-6.34, 18.27], [-6.34, 25.45], [-5.5, 26.4], [19.5, 6.92]], sz); wall([[-6.3, 6.82], [-3.12, 6.82]], jz, .9); wall([[14.7, 6.82], [19.6, 6.82]], jz, .9);
  for (let i = 0; i < 3; i++) box(s, -6.05, 7.2 + i * .95, -5.45, 7.95 + i * .95, sz, sz + 1.1, [mat.ziv, mat.tamno, mat.tkan][i]);
  const cr = (x, y, z, r, c) => { const g = new THREE.Group(); g.position.y = z - .05; s.add(g); autoL(g, x * 100, y * 100, 5, r * 180 / Math.PI, c); };
  cr(-4.75, 2.9, jz, Math.PI / 2, '#dfe2e4'); cr(17.04, 2.9, jz, Math.PI / 2, '#8a2f2a'); cr(.4, 15.65, sz, Math.PI, '#2f4a68');
  palm(s, -1.3, 6.1, jz); pine(s, 22.1, 2.8, jz, .55); pine(s, 22.6, -1, jz, .5); palm(s, -1.9, 21, sz); palm(s, 5, 15.7, sz); cypress(s, 10.1, 8.4, sz); cypress(s, 12.95, 8.4, sz);
  for (const [x, y, k] of [[-20, 6, 1], [-22, 20, 1.2], [-21, -14, 1], [30, 22, 1.1], [18, 34, 1], [40, 12, 1.2], [-2, -18, 1], [22, -18, 1.1], [-26, 36, 1], [36, -16, .9]]) pine(s, x, y, idw(x, y), k);
  P.c = V(5, 6, 3); P.views = { 'Ptičja': [[-18, -15, 19], [4.5, 7, 2.5]], 'Jug, pročelje': [[7.35, -17, 7], [7.35, 3, 3.8]], 'Jug, ulaz s ceste': [[-17, -4.5, 6.5], [2, 3, 3]], 'Sjever, ulaz i parking': [[-15, 25, 8.5], [0, 11.5, 3.3]], 'Sjever, terase i vrt': [[19, 21, 8], [5, 10, 3.4]], 'Krovne terase': [[-4, -11, 17], [7.35, 3.5, 6.6]] };
  P.face = { J2: [2.6, -.2], J4: [2.6, -.2], J1: [12.1, -.2], J3: [12.1, -.2], S1: [-2.6, 11], S2: [-2.6, 11], S3: [-2.6, 11] };
  P.focus = { 0: [5.6, 6.5], 1: [5.6, 6.5], 2: [5.6, 6.5] }; P.span = 25; P.yard = { J: JP, S: SP }; for (const u of ['S1', 'S2', 'S3']) Object.assign(P.start[u][0], { x: 1.35, y: 10.55 }); return P;
}
function makeMaslina() {
  const P = mk('maslina'), G = GEO.maslina, H = 2.9, s = P.site;
  building(P, G.zgrada, H); roof(P, G.zgrada[2].fp, P.z0 + 3 * H + .05);
  flat(s, rect(-70, -70, 80, 90), -.02, mat.trava);
  flat(s, rect(-14, -70, -8, 27), .02, mat.asfalt); flat(s, rect(-14, 21, 80, 27), .021, mat.asfalt); flat(s, rect(-8, -70, -6.7, 19.8), .05, mat.tlak); flat(s, rect(-8, 19.7, 80, 21), .049, mat.tlak);
  for (let x = -5; x < 78; x += 6) flat(s, rect(x, 23.93, x + 3, 24.07), .035, mat.crta); for (let y = -68; y < 19; y += 6) flat(s, rect(-11.07, y, -10.93, y + 3), .035, mat.crta);
  lineBox(s, .3, 14.7, 6, 2.5, 5, 1, 'PM '); flat(s, rect(.3, 19.7, 15.3, 21.05), .055, mat.asfalt); flat(s, rect(0, 13.8, 15.8, 14.7), .045, mat.tlak); flat(s, rect(10.45, 7.12, 12.4, 14.7), .046, mat.tlak);
  P.gard = G.garden.map(p => { const o = flat(s, p, .05, mat.vrt); o.userData.u = 'M1'; return o; }); flat(s, [[6.96, -1.66], [11.64, -1.66], [11.64, 1.54], [10.42, 1.54], [10.42, .03], [6.96, .03]], .06, mat.keramika);
  flat(s, rect(-6.7, .1, 0, 1.4), .05, mat.tlak); flat(s, rect(-.2, -1.2, 3.4, .1), .049, mat.tlak);
  hedge(s, -6.4, 6.3, -6.4, 14.2); hedge(s, -6.4, 14.2, -3.4, 19); hedge(s, -3.4, 19, 0, 19.7); hedge(s, 0, 14.4, 0, 19.5); hedge(s, -6.3, 6.3, -.3, 6.3); hedge(s, 6.9, -6.6, 15.8, -6.6); hedge(s, 15.9, -6.6, 15.9, 14); hedge(s, 6.9, -6.6, 6.9, -1.9); hedge(s, 12.5, 7.2, 15.7, 7.2);
  hedge(s, -6.4, -6.6, 6.8, -6.6); hedge(s, -6.4, -6.6, -6.4, -.2);
  car(s, 1.55, 17.1, Math.PI / 2, '#dfe2e4'); car(s, 6.55, 17.1, Math.PI / 2, '#2f4a68'); car(s, 14.05, 17.1, Math.PI / 2, '#8a2f2a');
  for (const t of [[-4, 10, 'o'], [-3.4, 15.6, 'o', .9], [13.8, 4, 'o'], [14.6, -5.2, 'o', .7], [-3.5, -3.6, 'o', 1.1], [2.5, -4.2, 'o', .9], [26, 8, 'p'], [30, -10, 'p', 1.2], [10, -15, 'p'], [-19, 4, 'p', 1.1], [-20, -14, 'o', 1.4], [-20, 30, 'p'], [8, 33, 'p', 1.1], [28, 33, 'o', 1.5]]) tree(s, ...t);
  P.c = V(5, 7, 4); P.views = { 'Ptičja': [[-17, -18, 19], [5, 6, 3.5]], 'S ulice': [[-15, 28, 6.5], [5.5, 9, 4]], 'Parking i ulaz': [[23, 25, 9], [7, 11, 3]], 'Vrt': [[19, -16, 9], [6, 5, 3.6]], 'Lođa i balkon': [[-15, 2, 7.5], [4, 6.5, 4.5]] };
  P.focus = { 0: [5, 6.5], 1: [5.2, 6.9], 2: [5.2, 6.9] }; P.span = 21; return P;
}

// ---------- stanje i prikaz ----------
let P = null, cut = 'sve', sel = null, lblOn = false, furOn = true, walk = null; const extra = {}; let pick = new Set();
const CUT = [['sve', 'Cijela'], ['2', '2. kat'], ['1', '1. kat'], ['0', 'Prizemlje']];
function apply() {
  const t = cut === 'sve' ? 2 : +cut, all = cut === 'sve';
  P.roof.visible = all || !!walk; P.lv.forEach((g, k) => { g.visible = walk ? true : k <= t; P.lbl[k].visible = lblOn && !all && k === t && !walk; P.fur[k].visible = furOn; P.col[k].visible = !walk && (all || k < t); P.tint[k].visible = !walk && k === t; P.col[k].children.forEach(o => o.visible = o.userData.u === sel); P.tint[k].children.forEach(o => o.visible = o.userData.u === sel); });
  (P.gard || []).forEach(o => o.material = !walk && o.userData.u === sel ? VRTZ : mat.vrt);
  document.querySelectorAll('#cuts button').forEach(b => b.classList.toggle('on', b.dataset.c === cut)); $('bLbl').classList.toggle('on', lblOn); $('bFur').classList.toggle('on', furOn);
  kartica(); renderer.shadowMap.needsUpdate = true; dirty = 3;
}
const unitOf = id => P.cfg.stanovi.find(s => s.id === id) || P.cfg.terase.find(s => s.id === id);
const compass = () => { const d = new THREE.Vector3(); camera.getWorldDirection(d); const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion), q = Math.abs(d.y) > .99 ? up : d; $('komp').style.transform = `rotate(${-Math.atan2(q.x, -q.z) * 180 / Math.PI - (P.rot || 0)}deg)`; $('kompb').hidden = !P.rot; };
const VRTZ = mat.vrt.clone(); VRTZ.color.set('#4dff8c');
// kartica stana preko modela (mobitel)
function kartica() { const K = $('card'), u = sel && !walk && unitOf(sel); K.hidden = !u; if (u) K.innerHTML = `<button class="x" data-x aria-label="Zatvori">✕</button><b>${u.ime}${u.stan ? '' : u.id === 'T1' ? ' iznad Stana 3' : ' iznad Stana 4'}</b><span>${u.et ? u.et + ', ' : ''}${m2(u.m)}${u.dod ? ' + ' + u.dod : ''}${u.park ? ', ' + (u.park === 2 ? '2 parkirna mjesta' : 'parkirno mjesto') : ''}</span><strong${u.prodan ? ' class="p"' : ''}>${u.prodan ? 'Prodano' : eur(u.cijena || cijena(u))}</strong><div>${u.stan ? `<button data-walk="${u.id}">Uđi</button><button data-fly="${u.id}">Tlocrt</button>` : ''}<button data-more>${u.stan ? 'Sve o stanu' : 'Više o terasi'}</button></div>`; if (P.views) frameUp(); }
$('card').onclick = e => { const t = e.target.closest('button'); if (!t) return; if ('x' in t.dataset) { sel = null; apply(); panel(); } else if (t.dataset.walk) startWalk(t.dataset.walk, 0); else if (t.dataset.fly) flyUnit(t.dataset.fly); else $('side').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
let inset = 0;
let off = 0, offG = 0; // pomak kadra zbog alatne trake i kartice, glatko
function kadar() { camera.setViewOffset(stage.clientWidth, stage.clientHeight, 0, off, stage.clientWidth, stage.clientHeight); }
function frameUp(odmah) { const b = document.querySelector('.bar'); inset = walk ? 0 : b.offsetTop + b.offsetHeight; if (walk) { camera.clearViewOffset(); return; } const K = $('card'); offG = -inset * .42 + (K.hidden ? 0 : K.offsetHeight) * .4; if (odmah) off = offG; kadar(); }
let prvi = true;
function cam(p, t) { const a = stage.clientWidth / stage.clientHeight, k = a < 1 ? Math.min(1.4, 1 / a) : 1; const T = V(...t), C = V(...p); controls.leti(C.sub(T).multiplyScalar(k).add(T), T, prvi); frameUp(prvi); prvi = false; dirty = 3; }
function view(n) { cam(...P.views[n]); document.querySelectorAll('#views button').forEach(b => b.classList.toggle('on', b.textContent === n)); }
function setCut(c, fly = true) { cut = c; apply(); if (!fly) return; if (c === 'sve') return view(Object.keys(P.views)[0]); const f = P.focus[c], z = P.Zcut ? P.Zcut[c] : P.z0 + c * 2.9, s = P.span; cam([f[0] - s * .1, f[1] - s * .42, z + s], [f[0], f[1], z]); document.querySelectorAll('#views button').forEach(b => b.classList.remove('on')); }
function plan() { const c = cut === 'sve' ? '0' : cut; cut = c; apply(); const f = P.focus[c], z = P.Zcut ? P.Zcut[c] : P.z0 + c * 2.9; cam([f[0], f[1] - .05, z + P.span * 1.3], [f[0], f[1], z]); document.querySelectorAll('#views button').forEach(b => b.classList.toggle('on', b.textContent === 'Tlocrt')); }
function flyUnit(id) { const at = P.at[id], k = +Object.keys(at)[0]; cut = String(k); apply(); const p = at[k]; cam([p.x - 2.5, -p.z - 9, p.y + 11], [p.x, -p.z, p.y - 1]); }
function select(id) { sel = sel === id ? null : id; pick = new Set(); apply(); panel(); if (sel && !phone) $('side').scrollTop = 0; }

// ---------- bočni panel ----------
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const FL = ['Prizemlje', '1. kat', '2. kat'];
function lista(u) { return P.cfg.ekstre.concat(u.fh ? [['Podno grijanje u cijelom stanu', Math.round(u.fh * 100)]] : []).concat(u.ter ? [['Krovna terasa 38,3 m² (iznad Stana 4)', 35906.25]] : []).reverse(); }
function panel() {
  const C = P.cfg, u = sel && unitOf(sel), S = $('side'); let h = '';
  if (!u) {
    const f = C.stanovi.filter(s => !s.prodan);
    h = `<h1>${C.ime}, ${C.mjesto}</h1><p class="sub">${C.opis}</p><p class="note">Dodirni stan da pozeleni i otvori opis. Jedan prst okreće zgradu, dva prsta zumiraju, pomiču i zakreću.</p><h2>Stanovi i cijene</h2>` + [...C.stanovi, ...C.terase].map(s => `<button class="u${s.prodan ? ' sold' : ''}" data-u="${s.id}" style="--k:${s.prodan ? '#a3a19b' : '#19a34d'}"><i></i><b>${s.ime}</b><em>${s.prodan ? 'PRODANO' : eur(s.cijena || cijena(s))}</em><span>${s.et ? s.et + ' · ' : s.id === 'T1' ? 'Jug, iznad Stana 3 · ' : 'Jug, iznad Stana 4 · '}${m2(s.m)}${s.dod ? ' + ' + s.dod : ''}</span></button>`).join('')
      + `<p class="note" style="margin-top:10px">Slobodno ${f.length} od ${C.stanovi.length} stanova. Cijene su s PDV-om i parkingom, ${C.m2.toLocaleString('hr-HR')} €/m² obračunske površine.</p>`;
  } else if (!u.stan) {
    h = `<button data-back>← Svi stanovi</button><h1>${u.ime} iznad ${u.id === 'T1' ? 'Stana 3' : 'Stana 4'}</h1><p class="sub">Pineta Jug, iznad 1. kata · ${m2(u.m)}</p><div class="big">${u.prodan ? 'Prodano' : eur(u.cijena)}</div><p>${u.prodan ? 'Prodana je zajedno sa Stanom 3 u zgradi Jug.' : 'Obračun: 9,575 m² × 3.750 €. Prodajna stranica kaže da je može kupiti bilo koji stan, a glavni projekt je vodi kao pripadak Stana 4. To treba provjeriti s investitorom.'}</p><p class="note">Pergola i namještaj su prikaz, nisu u cijeni.</p>`;
  } else {
    const L = P.floors.filter(f => f.L.units[u.id]), ex = lista(u);
    h = `<button data-back>← Svi stanovi</button><h1>${u.ime}</h1><p class="sub">${C.ime} · ${u.et} · ${m2(u.m)}${u.dod ? ' + ' + u.dod : ''}</p>${u.nap ? `<p class="note">${u.nap}</p>` : ''}`;
    if (u.prodan) h += `<div class="big" style="color:var(--red)">Prodan</div><p>Prodan je zajedno s krovnom terasom iznad njega. Po cjeniku: stan ${eur(u.stan)} i terasa ${eur(u.vrt[1])}, ukupno ${eur(cijena(u))}.</p>`;
    else { let sum = cijena(u), upit = 0; const rows = [['Stan i ' + (u.park === 2 ? 'dva parkirna mjesta' : 'parkirno mjesto'), eur(u.stan)]]; if (u.vrt) rows.push([u.vrt[0] + ' (obavezno uz stan)', eur(u.vrt[1])]); ex.forEach(([n, p], i) => { if (pick.has(i)) { if (p == null) upit++; else sum += p; rows.push([n, p == null ? 'na upit' : eur(p)]); } });
      h += `<div class="big">${eur(sum)}</div><p class="sub">${pick.size ? 'S odabranim ekstrama' + (upit ? `, plus ${upit} na upit` : '') : 'Ukupno s PDV-om'}</p><table>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}<tr class="t"><td>Ukupno</td><td>${eur(sum)}${upit ? ' +' : ''}</td></tr></table>`; }
    h += `<div class="act"><button class="pri" data-walk="${u.id}">Prošeći kroz stan</button><button data-fly="${u.id}">Pokaži tlocrt</button></div>`;
    if (!u.prodan) h += `<h2>Ekstre</h2>` + ex.map(([n, p], i) => `<label class="x"><input type="checkbox" id="ex${i}" data-x="${i}" ${pick.has(i) ? 'checked' : ''}><span>${n}</span><em>${p == null ? 'na upit' : '+ ' + eur(p)}</em></label>`).join('');
    const op = C.oprema && C.oprema[u.id[0]]; if (op) h += `<h2>Oprema po projektu</h2><table class="op">${op.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>`;
    h += L.map(f => `<h2>Prostorije${L.length > 1 ? ', ' + FL[f.k] : ''}</h2><table>${f.L.rooms.filter(r => r.u === u.id).map(r => `<tr><td>${r.n}</td><td>${m2(r.a)}</td></tr>`).join('')}</table>`).join('') + (L.some(f => f.L.rooms.some(r => /lođa|terasa|balkon|natkriveni/i.test(r.n) && r.u === u.id)) ? '<p class="note" style="margin-top:8px">Vanjske natkrivene površine ulaze u obračun s koeficijentom.</p>' : '');
  }
  h += `<h2>Što je točno, a što orijentacijsko</h2><p class="note">${C.izvor || 'Iz prezentacije su cijene, statusi, površine i raspored prostorija. Zidovi su izvedeni iz ucrtanih obrisa prostorija. Pretpostavljeno je:'}</p><ul class="note">${C.pretp.map(t => `<li>${t}</li>`).join('')}</ul><p class="note">Investitor: ${C.inv}</p>`;
  S.innerHTML = h;
}
$('side').addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.u) select(t.dataset.u); else if ('back' in t.dataset) { sel = null; apply(); panel(); } else if (t.dataset.walk) startWalk(t.dataset.walk, 0); else if (t.dataset.fly) { flyUnit(t.dataset.fly); if (phone) scrollTo({ top: 0, behavior: 'smooth' }); } });
$('side').addEventListener('change', e => { const i = e.target.dataset.x; if (i === undefined) return; e.target.checked ? pick.add(+i) : pick.delete(+i); const id = e.target.id; panel(); $(id).focus({ preventScroll: true }); });

// ---------- šetnja ----------
const keys = {}; let yaw = 0, pitch = 0;
function startWalk(id, n) { const s = P.start[id]?.[n]; if (!s) return; if (sel !== id) { sel = id; pick = new Set(); panel(); } walk = { ...s, u: id, n: P.floors.filter(f => f.k === s.k) }; document.body.classList.add('walk'); controls.enabled = false; controls.p.clear(); yaw = 0; pitch = -.05;
  let best = -1; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; let d = 0; while (d < 9 && free(walk.x - Math.sin(a) * d, walk.y + Math.cos(a) * d)) d += .15; if (d > best) { best = d; yaw = a; } }
  hemi.intensity = 2.1; camera.fov = 68; frameUp(); camera.updateProjectionMatrix(); apply(); if (phone) scrollTo({ top: 0, behavior: 'smooth' }); }
function stopWalk() { walk = null; document.body.classList.remove('walk'); controls.enabled = true; updSun(); camera.fov = 42; camera.updateProjectionMatrix(); prvi = true; setCut(cut); }
function solid(x, y) { return walk.n.some(f => f.L.layers.some(([a, b, ps]) => a <= .5 && b > .5 && ps.some(p => inPoly(x, y, p)))); }
const REACH = [[.22, 0], [-.22, 0], [0, .22], [0, -.22]];
function free(x, y) { if (REACH.some(([a, b]) => solid(x + a, y + b))) return false; const ins = walk.n.some(f => f.L.rooms.some(r => inP(x, y, r.p) && !/^stubište|unutarnje|i stubište/i.test(r.n)) || f.L.ops.some(o => 'vpsuU'.includes(o.t) && x > o.b[0] - .1 && x < o.b[2] + .1 && y > o.b[1] - .1 && y < o.b[3] + .1)); return ins || (walk.k === 0 && !walk.n.some(f => inP(x, y, f.L.fp)) && (P.yard ? inP(x, y, P.yard[walk.u[0]]) : x > -7 && x < 19 && y > -8 && y < 39)); }
function stepWalk(dt) {
  const f = (keys.f ? 1 : 0) - (keys.b ? 1 : 0); yaw += ((keys.l ? 1 : 0) - (keys.r ? 1 : 0)) * 1.9 * dt; if (f) { const s = f * 1.9 * dt, nx = walk.x - Math.sin(yaw) * s, ny = walk.y + Math.cos(yaw) * s; if (free(nx, walk.y)) walk.x = nx; if (free(walk.x, ny)) walk.y = ny; }
  camera.position.copy(V(walk.x, walk.y, walk.z + 1.62)); camera.rotation.set(pitch, yaw, 0, 'YXZ');
  const r = walk.n.flatMap(q => q.L.rooms).find(q => inP(walk.x, walk.y, q.p)); $('wr').textContent = r ? r.n + ', ' + m2(r.a) : walk.k ? '' : 'Vanjski prostor';
}
const KM = { ArrowUp: 'f', w: 'f', ArrowDown: 'b', s: 'b', ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r' };
addEventListener('keydown', e => { if (!walk) return; if (e.key === 'Escape') stopWalk(); const k = KM[e.key]; if (k) { keys[k] = 1; e.preventDefault(); } }); addEventListener('keyup', e => { const k = KM[e.key]; if (k) keys[k] = 0; });
document.querySelectorAll('.pad button').forEach(b => { b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); keys[b.dataset.k] = 1; }; b.onpointerup = b.onpointercancel = () => keys[b.dataset.k] = 0; b.oncontextmenu = e => e.preventDefault(); });
$('wx').onclick = stopWalk;
let down = null; const ray = new THREE.Raycaster();
canvas.addEventListener('pointerdown', e => { if (walk && !down) { down = [e.clientX, e.clientY, e.pointerId]; try { canvas.setPointerCapture(e.pointerId); } catch { } } });
canvas.style.cursor = 'pointer';
canvas.addEventListener('pointermove', e => { if (!walk || !down || down[2] !== e.pointerId) return; yaw += (e.clientX - down[0]) * .005; pitch = Math.max(-1.2, Math.min(1.2, pitch + (e.clientY - down[1]) * .004)); down[0] = e.clientX; down[1] = e.clientY; });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (down && down[2] === e.pointerId) down = null; });
controls.onTap = e => { const r = canvas.getBoundingClientRect(); camera.updateMatrixWorld(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera); const top = cut === 'sve' ? 2 : +cut, list = [...P.tint[top].children, ...(P.gard || [])]; P.col.forEach((g, k) => { if (cut === 'sve' || k < top) list.push(...g.children); }); const hit = ray.intersectObjects(list, false)[0]; if (hit) select(hit.object.userData.u); else if (sel) { sel = null; apply(); panel(); } };

// ---------- sunce ----------
const MON = ['siječanj', 'veljača', 'ožujak', 'travanj', 'svibanj', 'lipanj', 'srpanj', 'kolovoz', 'rujan', 'listopad', 'studeni', 'prosinac'];
$('mon').innerHTML = MON.map((m, i) => `<option value="${i}" ${i === 5 ? 'selected' : ''}>${m}</option>`).join('');
function updSun() { const m = +$('mon').value, h = +$('hr').value, N = 21 + m * 30.4, R = Math.PI / 180, dst = m >= 3 && m <= 9 ? 1 : 0, ha = (h - dst - 1 + 13.85 / 15 - 12) * 15 * R, dec = 23.44 * Math.sin(2 * Math.PI * (284 + N) / 365) * R, lat = 44.87 * R;
  const el = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha)); let az = Math.acos(Math.max(-1, Math.min(1, (Math.sin(dec) - Math.sin(el) * Math.sin(lat)) / (Math.cos(el) * Math.cos(lat))))); if (ha > 0) az = 2 * Math.PI - az; const u = Math.max(el, .04);
  sun.position.copy(P.c).add(new THREE.Vector3(Math.sin(az) * Math.cos(u), Math.sin(u), -Math.cos(az) * Math.cos(u)).multiplyScalar(70)); sun.target.position.copy(P.c); sun.target.updateMatrixWorld(); if (P.rot) { const a = P.rot * R, v = sun.position.clone().sub(P.c), E = v.x, N = -v.z; sun.position.copy(P.c).add(new THREE.Vector3(E * Math.cos(a) - N * Math.sin(a), v.y, -(E * Math.sin(a) + N * Math.cos(a)))); } const day = el > 0; sun.intensity = day ? 1.1 + 2.1 * Math.min(1, el / .6) : 0; hemi.intensity = day ? .75 : .25; sun.color.set(el < .2 ? '#ffd3a0' : '#fff3df'); scene.background.set(day ? '#c9d9e6' : '#2b3441'); scene.fog.color.copy(scene.background);
  $('hro').textContent = Math.floor(h) + ':' + String(Math.round(h % 1 * 60)).padStart(2, '0'); renderer.shadowMap.needsUpdate = true; dirty = 3; }
$('mon').onchange = $('hr').oninput = updSun;

// ---------- kontrole ----------
$('cuts').insertAdjacentHTML('beforeend', CUT.map(([k, t]) => `<button id="cut-${k}" data-c="${k}">${t}</button>`).join('')); $('cuts').onclick = e => { const c = e.target.dataset.c; if (c) setCut(c); };
$('views').onclick = e => { if (e.target.tagName !== 'BUTTON') return; const n = e.target.textContent; if (n === 'Tlocrt') return plan(); if (cut !== 'sve') { cut = 'sve'; apply(); } view(n); };
$('bLbl').onclick = () => { lblOn = !lblOn; if (lblOn && cut === 'sve') setCut('0'); else apply(); }; $('bFur').onclick = () => { furOn = !furOn; apply(); };
$('bWalk').onclick = () => { const [u, n] = $('wSel').value.split('|'); startWalk(u, +n); };
$('sw').onclick = e => { if (e.target.dataset.p) project(e.target.dataset.p); };
function stvori(id) { const p = id === 'pineta' ? makePineta() : makeMaslina(); p.lv.forEach((g, k) => { spoji(g, new Set([p.fur[k], p.lbl[k], p.col[k], p.tint[k]])); spoji(p.fur[k]); }); spoji(p.roof); spoji(p.site); return p; }
function project(id) { if (walk) stopWalk(); if (P) P.root.visible = false; P = PROJ[id] ||= stvori(id); P.root.visible = true; sel = null; cut = 'sve'; pick = new Set(); prvi = true;
  document.querySelectorAll('#sw button').forEach(b => b.classList.toggle('on', b.dataset.p === id)); $('views').innerHTML = '<b>Pogled</b>' + Object.keys(P.views).concat('Tlocrt').map(v => `<button>${v}</button>`).join('');
  $('wSel').innerHTML = P.cfg.stanovi.flatMap(u => P.start[u.id].map((s, i, a) => `<option value="${u.id}|${i}">${u.ime}${a.length > 1 ? ', ' + FL[s.k] : ''}</option>`)).join('');
  apply(); updSun(); panel(); view(Object.keys(P.views)[0]); try { if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id); } catch { } }
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (PONUDA[h] && P.id !== h) project(h); });
let dirty = 3, last = 0, mir = 0, sporo = 0; const PUNO = Math.min(devicePixelRatio, 2); let brzo = Math.min(PUNO, phone ? 1.5 : 2), sad = PUNO; renderer.shadowMap.autoUpdate = false;
const ostrina = q => { if (Math.abs(q - sad) > .01) { sad = q; renderer.setPixelRatio(q); } };
function size() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; if (P) frameUp(); camera.updateProjectionMatrix(); dirty = 3; }
const ro = new ResizeObserver(size); ro.observe(stage); size();
function frame(t) { requestAnimationFrame(frame); const raw = t - last, dt = Math.min(.05, raw / 1000); last = t; if (window.__stop) return;
  let mice = false; if (walk) { stepWalk(dt); mice = true; } else { mice = controls.korak(dt); if (Math.abs(offG - off) > .4) { off += (offG - off) * (1 - Math.exp(-dt * 9)); kadar(); mice = true; } }
  if (mice) { if (mir === 0 && raw < 200) { sporo = sporo * .9 + raw * .1; if (sporo > 26 && brzo > 1) { brzo = Math.max(1, brzo - .25); sporo = 16; } } mir = 0; ostrina(brzo); dirty = 1; } else if (++mir === 8) { ostrina(PUNO); dirty = 1; }
  if (dirty > 0) { dirty--; renderer.render(scene, camera); compass(); } }
await Promise.race([document.fonts.load('800 20px Archivo'), new Promise(r => setTimeout(r, 1500))]).catch(() => 0);
project(PONUDA[location.hash.slice(1)] ? location.hash.slice(1) : 'pineta'); $('load').remove(); requestAnimationFrame(frame);
window.__t = { renderer, camera, controls, setCut, view, select, startWalk, stopWalk, project, plan, flyUnit, cam, state: () => ({ walk, yaw, sel, cut }), render() { if (!walk) { controls.skoci(); off = offG; kadar(); } if (walk) stepWalk(0); renderer.render(scene, camera); compass(); }, keys, step: stepWalk };
