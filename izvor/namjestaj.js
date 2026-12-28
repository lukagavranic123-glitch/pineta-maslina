// Namještaj preuzet iz modela Lovežica (isti komadi i materijali). Mjere u cm, y = sjever zgrade.
// zapis: [tip, x, y, širina x, dubina y, smjer (0 = leđa na manjem y, 180 = na većem y, 90 = na manjem x, 270 = na većem x), opcije]
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const V = (x, y, z) => new THREE.Vector3(x / 100, z / 100, -y / 100);
const M = o => new THREE.MeshStandardMaterial({ roughness: .85, metalness: 0, envMapIntensity: .45, ...o });
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
function tex(draw, size = 256) { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function noise(g, s, base, amp, n = 4000) { g.fillStyle = base; g.fillRect(0, 0, s, s); for (let i = 0; i < n; i++) { const v = (rnd() - .5) * amp, c = v > 0 ? 255 : 0; g.fillStyle = `rgba(${c},${c},${c},${Math.abs(v)})`; g.fillRect(rnd() * s, rnd() * s, 2, 2); } }
const mat = { staklo: new THREE.MeshStandardMaterial({ color: '#9fbccc', transparent: true, opacity: .25, roughness: .05, depthWrite: false }) };
function mesh(geo, m, g, cast = true) { const o = new THREE.Mesh(geo, m); o.castShadow = cast && !m.transparent; o.receiveShadow = true; g.add(o); return o; }
function box(g, x0, y0, x1, y1, z0, z1, m) { const o = mesh(new THREE.BoxGeometry(Math.max(.1, Math.abs(x1 - x0)) / 100, Math.max(.1, z1 - z0) / 100, Math.max(.1, Math.abs(y1 - y0)) / 100), m, g); o.position.copy(V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); return o; }
function flat(g, p, z, m) { const geo = new THREE.ShapeGeometry(new THREE.Shape(p.map(([a, b]) => new THREE.Vector2(a / 100, b / 100)))); geo.rotateX(-Math.PI / 2); geo.translate(0, z / 100, 0); return mesh(geo, m, g, false); }
// veliki L-kauč: ['L', x, y stražnjeg ugla, dužina, dubina, kut okretanja, { lez: širina, dub: istak ležaja, zrc: ležaj na drugoj strani }]
function L(g, [, x, y, W, D, kut, o], z) { const q = new THREE.Group(); namjestaj([['kaucL', 0, 0, W, D, 0, { lezaj: [0, D, o.lez, D + o.dub] }]], q, 0); if (o.zrc) q.scale.x = -1; q.rotation.y = kut * Math.PI / 180; const p = V(x, y, 0); q.position.set(p.x, z, p.z); g.add(q); }
const FM = {
  hrast: M({ map: tex((g, s) => { g.fillStyle = '#b98f62'; g.fillRect(0, 0, s, s); for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(90,60,30,${0.08 + rnd() * 0.12})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); const y = rnd() * s; g.moveTo(0, y); g.bezierCurveTo(s * .3, y + rnd() * 8 - 4, s * .7, y + rnd() * 8 - 4, s, y + rnd() * 6 - 3); g.stroke(); } }, 256, 1), roughness: 0.55 }),
  orah: M({ color: '#5b3d2a', roughness: 0.5 }),
  lak: M({ color: '#f3f2ee', roughness: 0.25, metalness: 0.02 }),
  lakSivi: M({ color: '#5c6166', roughness: 0.3 }),
  ploca: M({ map: tex((g, s) => { noise(g, s, '#e4e1da', 0.08, 5000); g.strokeStyle = 'rgba(120,120,120,.15)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(rnd() * s, 0); g.bezierCurveTo(rnd() * s, s * .3, rnd() * s, s * .6, rnd() * s, s); g.stroke(); } }, 256, 1), roughness: 0.2 }),
  tkSiva: M({ color: '#8a8d91', roughness: 0.95 }), tkBez: M({ color: '#c7b49a', roughness: 0.95 }), tkPlava: M({ color: '#4a5a6e', roughness: 0.95 }),
  tkZelena: M({ color: '#6f7a5b', roughness: 0.95 }), tkTerra: M({ color: '#b46a48', roughness: 0.95 }),
  posteljina: M({ color: '#f1efe9', roughness: 0.9 }), deka: M({ color: '#9aa7a3', roughness: 0.95 }),
  crnoMetal: M({ color: '#1d1e20', roughness: 0.4, metalness: 0.6 }), krom: M({ color: '#d9dcdf', roughness: 0.12, metalness: 1 }),
  keramika: new THREE.MeshPhysicalMaterial({ color: '#fbfbf9', roughness: 0.15, clearcoat: 0.8, clearcoatRoughness: 0.1 }),
  ekran: M({ color: '#0d0f12', roughness: 0.08, metalness: 0.3 }), crnoStaklo: M({ color: '#101113', roughness: 0.05, metalness: 0.4 }),
  ogledalo: M({ color: '#e8eef2', roughness: 0.02, metalness: 1 }),
  tepih: M({ map: tex((g, s) => { noise(g, s, '#cfc6b8', 0.12, 12000); g.strokeStyle = 'rgba(90,80,70,.35)'; g.lineWidth = 6; g.strokeRect(14, 14, s - 28, s - 28); }, 256, 1), roughness: 1 }),
  lamp: M({ color: '#f4ead6', emissive: '#ffd9a0', emissiveIntensity: 0.35, roughness: 0.8 }),
  biljka: M({ color: '#3f6b35', roughness: 0.8 }), lonac: M({ color: '#d9d4cb', roughness: 0.7 }),
  ratan: M({ color: '#8b7255', roughness: 0.9 }),
};
function rbox(g, x0, y0, x1, y1, z0, z1, m, rad = 4) {
  const w = Math.abs(x1 - x0), d = Math.abs(y1 - y0), h = Math.abs(z1 - z0); if (w < 0.5 || d < 0.5 || h < 0.5) return null;
  const r = Math.min(rad, w / 2.2, d / 2.2, h / 2.2) / 100;
  const o = mesh(new RoundedBoxGeometry(w / 100, h / 100, d / 100, 3, r), m, g); o.position.copy(V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); return o;
}
function cyl(g, x, y, z0, z1, r, m, seg = 20, r2) { const o = mesh(new THREE.CylinderGeometry((r2 ?? r) / 100, r / 100, (z1 - z0) / 100, seg), m, g); o.position.copy(V(x, y, (z0 + z1) / 2)); return o; }
export function namjestaj(lista, g, z0m) {
  const z0 = z0m * 100;
  for (const f of lista) {
    if (f[0] === 'L') { L(g, f, z0m); continue; }
    let [t, x, y, w, d, rot, opt] = f; const x1 = x + w, y1 = y + d, cx = (x + x1) / 2, cy = (y + y1) / 2;
    const zf = z0;
    const B = (a, b, c, e, h0, h1, m) => box(g, Math.min(a, c), Math.min(b, e), Math.max(a, c), Math.max(b, e), zf + h0, zf + h1, m);
    const RB = (a, b, c, e, h0, h1, m, r) => rbox(g, Math.min(a, c), Math.min(b, e), Math.max(a, c), Math.max(b, e), zf + h0, zf + h1, m, r);
    const back = s => rot === 0 ? [x, y, x1, y + s] : rot === 180 ? [x, y1 - s, x1, y1] : rot === 90 ? [x, y, x + s, y1] : [x1 - s, y, x1, y1];
    const front = s => rot === 0 ? [x, y1 - s, x1, y1] : rot === 180 ? [x, y, x1, y + s] : rot === 90 ? [x1 - s, y, x1, y1] : [x, y, x + s, y1];
    const along = rot === 0 || rot === 180; // duža os po x
    // podjela po dužoj osi na n dijelova, unutar pojasa [p0,p1] dubine
    const split = (n, i, pad = 0) => { if (along) { const L = (w - 2 * pad) / n; return [x + pad + i * L, x + pad + (i + 1) * L]; } const L = (d - 2 * pad) / n; return [y + pad + i * L, y + pad + (i + 1) * L]; };
    const band = (s0, s1) => rot === 0 ? [y + s0, y + s1] : rot === 180 ? [y1 - s1, y1 - s0] : rot === 90 ? [x + s0, x + s1] : [x1 - s1, x1 - s0];
    const R2 = (u0, u1, v0, v1, h0, h1, m, r) => along ? RB(u0, v0, u1, v1, h0, h1, m, r) : RB(v0, u0, v1, u1, h0, h1, m, r);
    const B2 = (u0, u1, v0, v1, h0, h1, m) => along ? B(u0, v0, u1, v1, h0, h1, m) : B(v0, u0, v1, u1, h0, h1, m);
    const depth = along ? d : w;
    switch (t) {
      case 'kuhinja': case 'otok': {
        B(x + 2, y + 2, x1 - 2, y1 - 2, 0, 10, FM.lakSivi);
        const L = along ? w : d, n = Math.max(1, Math.round(L / 60));
        for (let i = 0; i < n; i++) { const [u0, u1] = split(n, i); const [v0, v1] = t === 'otok' ? [along ? y : x, along ? y1 : x1] : band(0, depth); B2(u0 + 0.6, u1 - 0.6, v0, v1, 10, 86, FM.lak);
          const [fa, fb] = t === 'otok' ? band(depth - 1, depth + 0.6) : band(depth - 0.5, depth + 0.6); B2(u0 + 15, u1 - 15, fa, fb, 80, 82, FM.krom); }
        B(x - 1, y - 1, x1 + 1, y1 + 1, 86, 90, FM.ploca);
        if (t === 'kuhinja') {
          const [a, b, c, e] = back(35);
          for (let i = 0; i < n; i++) { const [u0, u1] = split(n, i); const [v0, v1] = band(0, 35); B2(u0 + 0.6, u1 - 0.6, v0, v1, 150, 215, FM.hrast); }
          const [v0, v1] = band(depth * 0.25, depth * 0.85); const [h0, h1] = split(n, Math.min(1, n - 1)); B2(h0 + 4, h1 - 4, v0, v1, 90, 90.8, FM.crnoStaklo);
          const [s0, s1] = split(n, Math.max(0, n - 2)); B2(s0 + 6, s1 - 6, v0, v1, 89.5, 90.5, FM.krom);
          const tp = along ? [(s0 + s1) / 2, band(4, 8)[0]] : [band(4, 8)[0], (s0 + s1) / 2]; cyl(g, tp[0], tp[1], zf + 90, zf + 118, 1.5, FM.krom);
        } else {
          for (const k of [0.25, 0.75]) { const px = along ? x + w * k : (rot === 90 ? x1 + 35 : x - 35), py = along ? (rot === 0 ? y1 + 35 : y - 35) : y + d * k;
            cyl(g, px, py, zf, zf + 72, 2, FM.crnoMetal); cyl(g, px, py, zf + 72, zf + 76, 19, FM.tkSiva); }
        }
        break; }
      case 'hladnjak': RB(x + 1, y + 1, x1 - 1, y1 - 1, 0, 200, FM.krom, 2); B2(...split(1, 0, 4), ...band(depth - 0.5, depth + 0.4), 120, 122, FM.crnoMetal); break;
      case 'stol': case 'stol_vrt': {
        const top = t === 'stol' ? FM.hrast : FM.crnoMetal; RB(x, y, x1, y1, 72, 76, top, 1);
        for (const [a, b] of [[x + 6, y + 6], [x1 - 9, y + 6], [x + 6, y1 - 9], [x1 - 9, y1 - 9]]) B(a, b, a + 3, b + 3, 0, 72, FM.crnoMetal);
        const n = (opt && opt.stolice) || (t === 'stol_vrt' ? 0 : 0); const long = d >= w; const cs = [];
        if (n === 8) { const ks = [0.18, 0.5, 0.82]; for (const k of ks) { if (long) { cs.push([x - 50, y + d * k - 22, 90]); cs.push([x1 + 6, y + d * k - 22, 270]); } else { cs.push([x + w * k - 22, y - 50, 0]); cs.push([x + w * k - 22, y1 + 6, 180]); } }
          if (long) { cs.push([(x + x1) / 2 - 22, y - 50, 0]); cs.push([(x + x1) / 2 - 22, y1 + 6, 180]); } else { cs.push([x - 50, (y + y1) / 2 - 22, 90]); cs.push([x1 + 6, (y + y1) / 2 - 22, 270]); } }
        else
        if (n) { if (long) { for (const yy of [y + d * 0.28, y + d * 0.72]) { cs.push([x - 50, yy - 22, 90]); cs.push([x1 + 6, yy - 22, 270]); } if (n > 4) { cs.push([(x + x1) / 2 - 22, y - 50, 0]); cs.push([(x + x1) / 2 - 22, y1 + 6, 180]); } }
          else { for (const xx of [x + w * 0.28, x + w * 0.72]) { cs.push([xx - 22, y - 50, 0]); cs.push([xx - 22, y1 + 6, 180]); } if (n > 4) { cs.push([x - 50, (y + y1) / 2 - 22, 90]); cs.push([x1 + 6, (y + y1) / 2 - 22, 270]); } } }
        for (const c of (opt && opt.cs) || []) cs.push(c);
        for (const [a, b, r] of cs) chair(g, a, b, zf, r);
        break; }
      case 'kaucL': case 'kauc': {
        const cm = t === 'kaucL' ? FM.tkSiva : FM.tkSiva;
        const [v0, v1] = band(0, depth), arm = 16;
        if (t === 'kaucL' && opt && opt.lezaj) { const [la, lb, lc, le] = opt.lezaj;
          if (opt.arm === 'y') { RB(la, lb, lc + 2, le, 6, 40, cm, 5); RB(la, lb, lc + 2, lb + arm, 6, 62, cm, 5); RB(la + 1, lb + arm, lc, le - 1, 40, 50, cm, 5); }
          else { RB(la, lb - 2, lc, le, 6, 40, cm, 5); RB(la, lb - 2, la + arm, le, 6, 62, cm, 5); RB(la + arm, lb, lc - 1, le - 1, 40, 50, cm, 5); }
          B(la + 6, le - 9, la + 9, le - 6, 0, 6, FM.crnoMetal); B(lc - 9, le - 9, lc - 6, le - 6, 0, 6, FM.crnoMetal); }
        R2(...split(1, 0), v0, v1, 6, 40, cm, 5);
        const [a0, a1] = split(1, 0); const armL = t === 'kaucL' ? 0 : arm; if (armL) R2(a0, a0 + arm, v0, v1, 6, 62, cm, 5); R2(a1 - arm, a1, v0, v1, 6, 62, cm, 5);
        const [b0, b1] = band(0, 20); R2(a0 + armL, a1 - arm, b0, b1, 30, 82, cm, 6);
        if (t === 'kaucL') R2(a0, a0 + 16, band(20, depth)[0], band(20, depth)[1], 30, 82, cm, 6);
        const nseat = (along ? w : d) > 190 ? 3 : 2;
        for (let i = 0; i < nseat; i++) { const L = ((along ? w : d) - armL - arm) / nseat; const u0 = a0 + armL + i * L; const [s0, s1] = band(20, depth - 2); R2(u0 + 0.5, u0 + L - 0.5, s0, s1, 40, 50, cm, 5); const [p0, p1] = band(20, 36); R2(u0 + 4, u0 + L - 4, p0, p1, 50, 80, cm, 7); }
        const [q0, q1] = band(30, 44); R2(a0 + arm + 6, a0 + arm + 46, q0, q1, 50, 88, FM.tkTerra, 8);
        for (const u of [a0 + 6, a1 - 9]) for (const [l0] of [band(4, 7), band(depth - 7, depth - 4)]) B2(u, u + 3, l0, l0 + 3, 0, 6, FM.crnoMetal);
        break; }
      case 'fotelja': { const [v0, v1] = band(0, depth); R2(...split(1, 0), v0, v1, 8, 42, FM.tkZelena, 5); const [b0, b1] = band(0, 14); R2(...split(1, 0), b0, b1, 30, 84, FM.tkZelena, 5); const [s0, s1] = split(1, 0); R2(s0, s0 + 12, v0, v1, 30, 60, FM.tkZelena, 5); R2(s1 - 12, s1, v0, v1, 30, 60, FM.tkZelena, 5); break; }
      case 'stolic': { RB(x, y, x1, y1, 36, 40, FM.orah, 1.5); B(x + 3, y + 3, x1 - 3, y1 - 3, 0, 36, FM.crnoMetal).scale.set(0.15, 1, 0.15);
        const pad = (opt && opt.pad) || 45; const rg = flat(g, [[x - pad, y - pad], [x1 + pad, y - pad], [x1 + pad, y1 + pad], [x - pad, y1 + pad]], zf + 1.2, FM.tepih); break; }
      case 'stolic_vrt': cyl(g, cx, cy, zf, zf + 45, Math.min(w, d) / 2, FM.crnoMetal); cyl(g, cx + w, cy, zf, zf + 35, 18, FM.lonac, 16, 22); { const p = mesh(new THREE.IcosahedronGeometry(0.32, 1), FM.biljka, g); p.position.copy(V(cx + w, cy, zf + 60)); } break;
      case 'tv': { R2(...split(1, 0), ...band(0, depth), 12, 50, FM.orah, 1); B2(...split(1, 0, 3), ...band(depth - 0.3, depth + 0.3), 30, 31, FM.crnoMetal);
        const [u0, u1] = split(1, 0); const um = (u0 + u1) / 2; const tw = (opt && opt.tvw) || 144; const [v0, v1] = band(depth * 0.35, depth * 0.35 + 3); B2(um - tw / 2, um + tw / 2, v0, v1, 58, 58 + tw * 0.57, FM.ekran);
        for (const u of [u0 + 4, u1 - 7]) for (const [l0] of [band(4, 7), band(depth - 7, depth - 4)]) B2(u, u + 3, l0, l0 + 3, 0, 12, FM.crnoMetal); break; }
      case 'krevet2': case 'krevet1': {
        const head = rot === 0 ? 'y0' : rot === 180 ? 'y1' : rot === 90 ? 'x0' : 'x1';
        RB(x, y, x1, y1, 8, 30, FM.hrast, 2); RB(x + 3, y + 3, x1 - 3, y1 - 3, 30, 52, FM.posteljina, 6);
        const [a, b, c, e] = back(10); RB(a, b, c, e, 8, 115, FM.tkBez, 4);
        const [p, q, r2, s] = back(55); const n = t === 'krevet2' ? 2 : 1;
        for (let i = 0; i < n; i++) { if (along) { const L = (w - 20) / n, xx = x + 10 + i * L; RB(xx + 3, Math.min(q, s) + (rot === 0 ? 14 : 4), xx + L - 3, Math.max(q, s) - (rot === 180 ? 14 : 4), 50, 66, FM.posteljina, 7); }
          else { const L = (d - 20) / n, yy = y + 10 + i * L; RB(Math.min(p, r2) + (rot === 90 ? 14 : 4), yy + 3, Math.max(p, r2) - (rot === 270 ? 14 : 4), yy + L - 3, 50, 66, FM.posteljina, 7); } }
        const L = along ? d : w; const [f0, f1, f2, f3] = front(L * 0.62); RB(f0 + 1, f1 + 1, f2 - 1, f3 - 1, 50, 57, FM.deka, 4);
        for (const k of [0, 1]) for (const kk of [0, 1]) B(k ? x1 - 6 : x + 3, kk ? y1 - 6 : y + 3, k ? x1 - 3 : x + 6, kk ? y1 - 3 : y + 6, 0, 8, FM.crnoMetal);
        void head; break; }
      case 'nocni': RB(x, y, x1, y1, 0, 48, FM.hrast, 1.5); B(x + 4, y + 4, x1 - 4, y1 - 4, 24, 25, FM.orah); cyl(g, cx, cy, zf + 48, zf + 75, 2, FM.crnoMetal); cyl(g, cx, cy, zf + 66, zf + 84, 14, FM.lamp, 20, 9); break;
      case 'ormar': { const L = along ? w : d, n = Math.max(1, Math.round(L / 50));
        for (let i = 0; i < n; i++) { const [u0, u1] = split(n, i); B2(u0 + 0.4, u1 - 0.4, ...band(0, depth), 0, 225, FM.lak); const um = i % 2 ? u0 + 4 : u1 - 6; B2(um, um + 2, ...band(depth, depth + 2), 90, 130, FM.crnoMetal); } break; }
      case 'police': for (let k = 0; k < 5; k++) B(x, y, x1, y1, 2 + k * 48, 5 + k * 48, FM.crnoMetal); for (const [a, b] of [[x, y], [x1 - 4, y], [x, y1 - 4], [x1 - 4, y1 - 4]]) B(a, b, a + 4, b + 4, 0, 200, FM.crnoMetal);
        for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) if ((k + i) % 3) RB(x + 8 + i * 70, y + 5, x + 60 + i * 70, y1 - 5, 5 + k * 48, 35 + k * 48, [FM.tkTerra, FM.lonac, FM.tkPlava][(k + i) % 3], 2); break;
      case 'radni': RB(x, y, x1, y1, 72, 75, FM.hrast, 1); B(x + 2, y + 2, x + 5, y1 - 2, 0, 72, FM.crnoMetal); B(x1 - 5, y + 2, x1 - 2, y1 - 2, 0, 72, FM.crnoMetal);
        chair(g, cx - 22 + (along ? 0 : (rot === 90 ? 40 : -40)), cy - 22 + (along ? (rot === 0 ? 40 : -40) : 0), zf, along ? (rot === 0 ? 180 : 0) : (rot === 90 ? 270 : 90)); cyl(g, x + 15, y + 15, zf + 75, zf + 110, 1.2, FM.crnoMetal); cyl(g, x + 15, y + 15, zf + 104, zf + 116, 10, FM.lamp, 16, 6); break;
      case 'tus': RB(x, y, x1, y1, 0, 4, FM.keramika, 1); { const [a, b, c, e] = front(1.5); B(a, b, c, e, 4, 200, mat.staklo); const [p, q, r2, s] = back(3); cyl(g, (p + r2) / 2, (q + s) / 2, zf + 100, zf + 200, 1.2, FM.krom); cyl(g, (p + r2) / 2 + (along ? 0 : (rot === 90 ? 12 : -12)), (q + s) / 2 + (along ? (rot === 0 ? 12 : -12) : 0), zf + 198, zf + 200, 11, FM.krom); } break;
      case 'wc': case 'bide': { const [a, b, c, e] = back(t === 'wc' ? 16 : 10); if (t === 'wc') RB(a, b, c, e, 40, 82, FM.keramika, 3);
        const [f0, f1, f2, f3] = front(along ? d - (t === 'wc' ? 14 : 8) : w - (t === 'wc' ? 14 : 8)); const ox = (f0 + f2) / 2, oy = (f1 + f3) / 2;
        const bowl = cyl(g, ox, oy, zf, zf + 40, Math.min(w, d) / 2 - 3, FM.keramika, 24, Math.min(w, d) / 2 + 1); bowl.scale.z = 1.25; if (!along) { bowl.scale.z = 1; bowl.scale.x = 1.25; }
        cyl(g, ox, oy, zf + 40, zf + 42, Math.min(w, d) / 2, t === 'wc' ? FM.lak : FM.keramika, 24); break; }
      case 'umivaonik': { RB(x, y, x1, y1, 30, 80, FM.orah, 1.5); RB(x - 2, y - 2, x1 + 2, y1 + 2, 80, 86, FM.keramika, 2); const [a, b, c, e] = back(2); B(a, b, c, e, 100, 185, FM.ogledalo); cyl(g, cx, cy, zf + 86, zf + 100, 1.2, FM.krom); break; }
      case 'perilicaSus': for (const z of [0, 87]) { const zz = zf + z; rbox(g, x, y, x1, y1, zz, zz + 85, FM.lak, 2); const [a, b, c, e] = front(0.6); const fx = (a + c) / 2, fy = (b + e) / 2; const o = cyl(g, fx, fy, 0, 1, 17, FM.crnoStaklo, 24); o.position.copy(V(fx, fy, zz + 42)); if (along) o.rotation.x = Math.PI / 2; else o.rotation.z = Math.PI / 2; } break;
      case 'perilica': RB(x, y, x1, y1, 0, 85, FM.lak, 2); { const [a, b, c, e] = front(0.6); const fx = (a + c) / 2, fy = (b + e) / 2; const o = cyl(g, fx + (along ? 0 : rot === 90 ? 1 : -1), fy + (along ? (rot === 0 ? 1 : -1) : 0), zf + 25, zf + 26, 17, FM.crnoStaklo, 24);
        o.position.copy(V(fx, fy, zf + 42)); if (along) o.rotation.x = Math.PI / 2; else o.rotation.z = Math.PI / 2; } break;
      case 'stolica_vrt': chair(g, x, y, zf, rot, FM.ratan); break;
      case 'lezaljka': RB(x, y, x1, y1, 22, 32, FM.ratan, 3); RB(x + 4, y + 4, x1 - 4, y1 - 4, 32, 38, FM.posteljina, 3); { const [a, b, c, e] = front(55); RB(a + 4, b, c - 4, e, 38, 70, FM.posteljina, 5); } B(x + 4, y + 4, x + 8, y + 8, 0, 22, FM.crnoMetal); B(x1 - 8, y1 - 8, x1 - 4, y1 - 4, 0, 22, FM.crnoMetal); break;
      case 'ljestve': { const [v0, v1] = band(3, 6), [u0, u1] = split(1, 0); B2(u0, u0 + 3, v0, v1, 70, 185, FM.lak); B2(u1 - 3, u1, v0, v1, 70, 185, FM.lak); for (let k = 0; k < 14; k++) B2(u0, u1, v0, v1, 74 + k * 8, 76.5 + k * 8, FM.lak); B2(u0 + 4, u1 - 4, ...band(2, 8), 120, 160, FM.deka); break; }
      case 'klima': R2(...split(1, 0), ...band(0, 21), 218, 248, FM.lak, 4); B2(...split(1, 0, 5), ...band(12, 20), 217.4, 218, FM.lakSivi); break;
      case 'slika': B2(...split(1, 0), ...band(0, 3), 120, 180, FM.orah); B2(...split(1, 0, 3), ...band(3, 3.4), 123, 177, FM.tkPlava); break;
      case 'pec': cyl(g, cx, cy, zf, zf + 95, 22, FM.crnoMetal, 20); cyl(g, cx, cy, zf + 95, zf + 260, 7, FM.crnoMetal, 12); break;
      case 'auto': car(g, x + w / 2, y + d / 2, zf, rot === 90 || rot === 270 ? 0 : 90, opt && opt.boja); break;
    }
  }
}
function chair(g, x, y, z, rot, m = FM.hrast) { // 44 × 44, rot: smjer prema kojem gleda sjedeći (0 = +y)
  rbox(g, x + 2, y + 2, x + 42, y + 42, z + 43, z + 47, m, 1.5);
  const bk = rot === 0 ? [x + 2, y, x + 42, y + 4] : rot === 180 ? [x + 2, y + 40, x + 42, y + 44] : rot === 90 ? [x, y + 2, x + 4, y + 42] : [x + 40, y + 2, x + 44, y + 42];
  rbox(g, bk[0], bk[1], bk[2], bk[3], z + 47, z + 88, m, 1.5);
  for (const [a, b] of [[x + 4, y + 4], [x + 37, y + 4], [x + 4, y + 37], [x + 37, y + 37]]) box(g, a, b, a + 3, b + 3, z, z + 43, FM.crnoMetal);
}
export function car(g, cx, cy, z, angDeg, color = '#7f8c99') {
  const c = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color, metalness: 0.6, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08 });
  const glass = new THREE.MeshPhysicalMaterial({ color: '#1c252d', metalness: 0.2, roughness: 0.05, clearcoat: 1 });
  const ext = (pts, wdt, m, bev = 0.05) => { const s = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a / 100, b / 100)));
    const geo = new THREE.ExtrudeGeometry(s, { depth: wdt / 100 - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * 0.8, bevelSegments: 3, curveSegments: 6 }); geo.translate(0, 0, -(wdt / 100 - 2 * bev) / 2); return mesh(geo, m, c); };
  // bočni profil: x = dužina (prednji kraj +x), y = visina
  ext([[-228, 30], [-228, 72], [-220, 88], [-205, 95], [-120, 99], [130, 99], [200, 90], [224, 76], [228, 54], [226, 30], [180, 26], [172, 44], [153, 58], [128, 58], [108, 44], [100, 26], [-100, 26], [-108, 44], [-128, 58], [-153, 58], [-172, 44], [-180, 26]], 178, paint, 0.06);
  ext([[-122, 99], [-78, 140], [-20, 146], [40, 144], [112, 99]], 156, glass, 0.04);
  ext([[-70, 141], [-20, 147], [38, 145], [30, 142], [-20, 144], [-64, 139]], 150, paint, 0.03).position.y += 0.005;
  for (const [px, pz] of [[140, 81], [140, -81], [-140, 81], [-140, -81]]) {
    const tire = mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.22, 28), FM.crnoMetal, c); tire.rotation.x = Math.PI / 2; tire.position.set(px / 100, 0.33, pz / 100); tire.material = M({ color: '#151515', roughness: 0.9 });
    const rim = mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.225, 10), FM.krom, c); rim.rotation.x = Math.PI / 2; rim.position.set(px / 100, 0.33, pz / 100 + Math.sign(pz) * 0.002);
  }
  const lightF = M({ color: '#ffffff', emissive: '#e8f0ff', emissiveIntensity: 0.4, roughness: 0.1 }), lightR = M({ color: '#7a0d0d', emissive: '#a01010', emissiveIntensity: 0.4, roughness: 0.2 });
  for (const s of [1, -1]) { const a = mesh(new THREE.BoxGeometry(0.04, 0.08, 0.3), lightF, c); a.position.set(2.27, 0.78, s * 0.62); const b2 = mesh(new THREE.BoxGeometry(0.04, 0.07, 0.36), lightR, c); b2.position.set(-2.29, 0.85, s * 0.6); }
  const grill = mesh(new THREE.BoxGeometry(0.03, 0.14, 0.7), FM.crnoMetal, c); grill.position.set(2.27, 0.55, 0);
  c.position.copy(V(cx, cy, z)); c.rotation.y = angDeg * Math.PI / 180; g.add(c); return c;
}
