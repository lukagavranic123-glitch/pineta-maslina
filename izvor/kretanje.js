// Upravljanje pogledom. Jedan prst: okretanje. Dva prsta: zum (prema mjestu između prstiju), pomicanje i zakretanje.
// Miš: lijeva tipka okreće, desna ili Shift pomiče, kotačić zumira prema pokazivaču. Kretanje je glatko i ima kratko klizanje.
import * as THREE from 'three';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export class Kretanje {
  constructor(camera, el) {
    this.camera = camera; this.el = el; this.enabled = true; this.target = new THREE.Vector3();
    this.minR = 3.5; this.maxR = 80; this.minPhi = .03; this.maxPhi = 1.52; this.box = [[-22, -.5, -34], [32, 11, 22]];
    this.c = { t: new THREE.Vector3(), th: 0, ph: 1, r: 30 }; this.g = { t: new THREE.Vector3(), th: 0, ph: 1, r: 30 }; this.k = 18; this.v = [0, 0]; this.p = new Map(); this.tap = null; this.onTap = null;
    this.mirno = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const on = (n, f, o) => el.addEventListener(n, f, o);
    on('pointerdown', e => this.down(e)); on('pointermove', e => this.move(e)); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) on(n, e => this.up(e, n));
    on('wheel', e => this.wheel(e), { passive: false }); on('contextmenu', e => e.preventDefault());
    for (const n of ['touchstart', 'touchmove', 'gesturestart', 'gesturechange']) on(n, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  }
  // točka pod prstom na ravnini kroz cilj, okomitoj na pogled
  pod(x, y) { const r = this.el.getBoundingClientRect(), n = new THREE.Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), ray = new THREE.Raycaster(); this.camera.updateMatrixWorld(); ray.setFromCamera(n, this.camera); const d = new THREE.Vector3(); this.camera.getWorldDirection(d); return ray.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(d, this.c.t), new THREE.Vector3()); }
  stegni() { const g = this.g; g.r = clamp(g.r, this.minR, this.maxR); g.ph = clamp(g.ph, this.minPhi, this.maxPhi); ['x', 'y', 'z'].forEach((a, i) => g.t[a] = clamp(g.t[a], this.box[0][i], this.box[1][i])); }
  okreni(dx, dy) { const s = 2.6 / Math.min(this.el.clientHeight, 620); this.g.th -= dx * s; this.g.ph -= dy * s; this.stegni(); }
  pomakni(dx, dy) { const u = 2 * this.g.r * Math.tan(this.camera.fov * Math.PI / 360) / this.el.clientHeight, m = new THREE.Matrix4().extractRotation(this.camera.matrixWorld), X = new THREE.Vector3().setFromMatrixColumn(m, 0), Y = new THREE.Vector3().setFromMatrixColumn(m, 1);
    // okomiti potez ide naprijed/natrag po tlu, uz pročelje i gore/dolje
    const F = new THREE.Vector3(-Math.sin(this.g.th), 0, -Math.cos(this.g.th)), w = clamp(Math.cos(this.g.ph) * 1.6, 0, 1); const up = Y.clone().multiplyScalar(1 - w).add(F.multiplyScalar(w)); this.g.t.addScaledVector(X, -dx * u).addScaledVector(up, dy * u); this.stegni(); }
  zum(f, x, y) { const r0 = this.g.r, r1 = clamp(r0 * f, this.minR, this.maxR), q = this.pod(x, y); if (q) this.g.t.add(q.sub(this.c.t).multiplyScalar((1 - r1 / r0) * .9)); this.g.r = r1; this.stegni(); }
  par() { const [a, b] = [...this.p.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.max(30, Math.hypot(a.x - b.x, a.y - b.y)), a: Math.atan2(b.y - a.y, b.x - a.x) }; }
  down(e) { if (!this.enabled) return; try { this.el.setPointerCapture(e.pointerId); } catch { } this.p.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button, s: e.shiftKey }); this.v = [0, 0]; this.k = 18;
    if (this.p.size === 1) this.tap = { x: e.clientX, y: e.clientY, t: e.timeStamp, prag: e.pointerType === 'mouse' ? 5 : 11 }; else { this.tap = null; if (this.p.size === 2) this.par0 = this.par(); } }
  move(e) { const q = this.p.get(e.pointerId); if (!q || !this.enabled) return; const dx = e.clientX - q.x, dy = e.clientY - q.y;
    if (this.p.size === 1) { if (this.tap) { if (Math.hypot(e.clientX - this.tap.x, e.clientY - this.tap.y) < this.tap.prag) return; this.tap = null; q.x = e.clientX; q.y = e.clientY; this.tm = e.timeStamp; return; }
      q.x = e.clientX; q.y = e.clientY; if (q.b === 2 || q.b === 1 || q.s) this.pomakni(dx, dy); else { this.okreni(dx, dy); const n = e.timeStamp, dt = Math.max(4, n - (this.tm || n)); this.tm = n; this.v = [this.v[0] * .6 + dx / dt * .4, this.v[1] * .6 + dy / dt * .4]; } }
    else if (this.p.size === 2) { q.x = e.clientX; q.y = e.clientY; const n = this.par(), o = this.par0; let da = n.a - o.a; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
      if (n.d !== o.d) this.zum(o.d / n.d, n.x, n.y); this.pomakni(n.x - o.x, n.y - o.y); this.g.th += da; this.par0 = n; } }
  up(e, n) { const q = this.p.get(e.pointerId); if (!q) return; this.p.delete(e.pointerId);
    if (this.p.size === 1) { this.v = [0, 0]; this.tm = 0; return; } if (this.p.size === 2) { this.par0 = this.par(); return; } if (this.p.size) return;
    if (this.tap && n === 'pointerup' && e.timeStamp - this.tap.t < 600) this.onTap && this.onTap(e); else if (!this.tap && e.timeStamp - (this.tm || 0) < 60 && !this.mirno) { const m = 110; this.k = 7; this.okreni(clamp(this.v[0] * m, -160, 160), clamp(this.v[1] * m, -90, 90)); } this.tap = null; }
  wheel(e) { if (!this.enabled) return; e.preventDefault(); this.k = 12; const d = clamp(e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 400 : 1), -160, 160); this.zum(Math.exp(d * (e.ctrlKey ? .009 : .0016)), e.clientX, e.clientY); }
  // let na zadani položaj
  leti(pos, t, odmah) { const d = pos.clone().sub(t), r = d.length(), g = this.g; g.t.copy(t); g.r = r; g.ph = Math.acos(clamp(d.y / r, -1, 1)); let th = Math.atan2(d.x, d.z); while (th - this.c.th > Math.PI) th -= 2 * Math.PI; while (th - this.c.th < -Math.PI) th += 2 * Math.PI; g.th = th; this.stegni(); this.k = 5.5; if (odmah || this.mirno) this.skoci(); }
  skoci() { const { c, g } = this; c.t.copy(g.t); c.th = g.th; c.ph = g.ph; c.r = g.r; this.postavi(); }
  postavi() { const { t, th, ph, r } = this.c, s = Math.sin(ph); this.target.copy(t); this.camera.position.set(t.x + r * s * Math.sin(th), Math.max(.6, t.y + r * Math.cos(ph)), t.z + r * s * Math.cos(th)); this.camera.lookAt(t); }
  // vraća true dok se pogled miče
  korak(dt) { const { c, g } = this, a = 1 - Math.exp(-dt * this.k), d = Math.abs(g.th - c.th) + Math.abs(g.ph - c.ph) + Math.abs(Math.log(g.r / c.r)) + g.t.distanceTo(c.t) / c.r; if (d < .0002) { if (d > 0) { this.skoci(); return true; } return false; }
    c.t.lerp(g.t, a); c.th += (g.th - c.th) * a; c.ph += (g.ph - c.ph) * a; c.r *= Math.pow(g.r / c.r, a); this.postavi(); return true; }
}
// Spaja nepomične dijelove grupe po materijalu: tisuće crtanja postaju nekoliko desetaka.
export function spoji(grupa, izuzmi = new Set()) {
  grupa.updateWorldMatrix(true, true); const inv = grupa.matrixWorld.clone().invert(), K = new Map(), van = [];
  const hod = o => { if (izuzmi.has(o)) return; for (const d of [...o.children]) hod(d); if (!o.isMesh || o.userData.u) return; van.push(o);
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, M = inv.clone().multiply(o.matrixWorld), N = new THREE.Matrix3().getNormalMatrix(M), zrc = M.determinant() < 0, P = geo.attributes.position, Q = geo.attributes.normal, U = geo.attributes.uv, mats = Array.isArray(o.material) ? o.material : null, dio = mats ? geo.groups : [{ start: 0, count: P.count, materialIndex: 0 }], p = new THREE.Vector3(), n = new THREE.Vector3();
    for (const { start, count, materialIndex } of dio) { const m = mats ? mats[materialIndex] : o.material; if (!m) continue; const kljuc = m.uuid + o.castShadow + o.receiveShadow + o.renderOrder; let b = K.get(kljuc); if (!b) K.set(kljuc, b = { m, o, p: [], n: [], u: [] });
      for (let i = 0; i < Math.min(count, P.count - start); i++) { const j = start + (zrc ? i - i % 3 + 2 - i % 3 : i); p.fromBufferAttribute(P, j).applyMatrix4(M); n.fromBufferAttribute(Q, j).applyMatrix3(N).normalize(); b.p.push(p.x, p.y, p.z); b.n.push(n.x, n.y, n.z); U ? b.u.push(U.getX(j), U.getY(j)) : b.u.push(0, 0); } } };
  hod(grupa); van.forEach(o => { o.removeFromParent(); o.geometry.dispose(); });
  for (const b of K.values()) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); const o = new THREE.Mesh(g, b.m); o.castShadow = b.o.castShadow; o.receiveShadow = b.o.receiveShadow; o.renderOrder = b.o.renderOrder; o.matrixAutoUpdate = false; grupa.add(o); }
}
