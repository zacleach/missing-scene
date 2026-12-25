// Things every scene is built from: materials, simple shapes, shelves of junk, and the way solid things block you.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { floorboards, wallpaper, plaster, wood, cloth, metal, card, rnd, span, pick, fbm } from './textures.js';

export { card, rnd, span, pick, fbm, mergeGeometries, RoundedBoxGeometry };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)), rand = (a, b) => a + Math.random() * (b - a);
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const std = (t, o = {}) => new THREE.MeshStandardMaterial({ ...t, bumpScale: 2, roughness: .8, ...o });
export const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });

let cache;
export function materials() {
  if (cache) return cache;
  cache = {
    floor: std(floorboards([3, 3]), { roughness: .62, bumpScale: 4 }),
    paper: std(wallpaper([3, 1], [.66, .72, .5, .5, .2, .16]), { roughness: .92 }),
    paperSide: std(wallpaper([2.4, 1], [.66, .72, .5, .5, .2, .16]), { roughness: .92 }),
    plaster: std(plaster([3, 3]), { roughness: .95, bumpScale: 3 }),
    grey: std(plaster([2, 1.4], [.78, .84, .78]), { roughness: .95, bumpScale: 3 }),
    dark: std(wood([1, 2], [.36, .23, .16]), { roughness: .55 }),
    oak: std(wood([1, 1], [.56, .38, .24]), { roughness: .6 }),
    pale: std(wood([1, 1], [.72, .6, .44]), { roughness: .8 }),
    metal: std(metal([1, 1]), { metalness: .65, roughness: .5 }),
    brass: std(metal([1, 1], [.78, .62, .3]), { metalness: .85, roughness: .34 }),
    cloth: std(cloth([2, 2], [.5, .16, .15]), { roughness: 1, side: THREE.DoubleSide }),
    snow: std(plaster([2, 2], [.95, 1, 1.05]), { roughness: 1, color: 0xdfeaf2 }),
    black: std({}, { color: 0x0b0a0a, roughness: .4 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xbfd2cc, transparent: true, opacity: .16, roughness: .05, side: THREE.DoubleSide, depthWrite: false }),
    junk: std({ bumpMap: wood([1, 1]).bumpMap }, { vertexColors: true, roughness: .55, bumpScale: .6 }),
    junkMetal: std({ bumpMap: metal([1, 1]).bumpMap }, { vertexColors: true, roughness: .35, metalness: .7, bumpScale: .8 }),
    junkGlass: new THREE.MeshPhysicalMaterial({ vertexColors: true, transparent: true, opacity: .45, roughness: .06, depthWrite: false }),
  };
  return cache;
}

const palette = [[.55, .2, .16], [.2, .32, .3], [.62, .52, .3], [.3, .2, .13], [.18, .22, .32], [.68, .64, .54], [.4, .38, .33], [.45, .3, .16], [.24, .3, .2]];
export const tint = (g, c) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
export const lathe = (pts, s = 18) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), s);
const rb = (w, h, d, r = .01) => new RoundedBoxGeometry(w, h, d, 2, r);
// each returns [[geometry, colour, kind], ...] standing on y = 0
const kinds = [
  () => { const w = span(.18, .34), h = span(.12, .2), c = pick(palette), o = [[rb(w, h, .13, .02).translate(0, h / 2, 0), c, 0]]; o.push([new THREE.CylinderGeometry(h * .3, h * .3, .012, 20).rotateX(1.57).translate(-w * .2, h * .52, .07), [.75, .7, .55], 0]); for (let i = 0; i < 2; i++) o.push([new THREE.CylinderGeometry(.013, .013, .025, 12).rotateX(1.57).translate(w * (.12 + i * .2), h * .3, .072), [.8, .75, .6], 1]); o.push([rb(w * .4, h * .3, .01, .003).translate(w * .22, h * .68, .066), [.12, .1, .08], 0]); return o; }, // radio
  () => { let y = 0; const o = []; for (let i = 0, n = 2 + rnd() * 4; i < n; i++) { const h = span(.022, .05), g = rb(span(.16, .24), h, span(.12, .16), .004); g.rotateY(span(-.3, .3)); g.translate(0, y + h / 2, 0); o.push([g, pick(palette), 0]); y += h; } return o; }, // stack of books
  () => { const h = span(.13, .26), r = span(.04, .065), c = pick([[.5, .62, .5], [.6, .4, .2], [.55, .6, .62]]); return [[lathe([[0, 0], [r, 0], [r, h * .72], [r * .55, h * .86], [r * .55, h]]), c, 2], [new THREE.CylinderGeometry(r * .62, r * .62, .025, 16).translate(0, h, 0), pick(palette), 1], [new THREE.CylinderGeometry(r * .9, r * .9, h * span(.2, .55), 14).translate(0, h * .22, 0), pick(palette), 0]]; }, // jar
  () => { const r = span(.07, .1); return [[new THREE.CylinderGeometry(r, r, .06, 28).rotateX(1.57).translate(0, r + .02, 0), [.62, .5, .25], 1], [new THREE.CylinderGeometry(r * .84, r * .84, .064, 28).rotateX(1.57).translate(0, r + .02, 0), [.85, .82, .7], 0], [rb(.006, r * .7, .004, .001).translate(0, r * 1.35 + .02, .035), [.05, .05, .05], 0], [rb(r * .5, .006, .004, .001).translate(r * .22, r + .02, .035), [.05, .05, .05], 0], [new THREE.SphereGeometry(.028, 12, 8, 0, 6.3, 0, 1.57).translate(-r * .5, r * 1.85, 0), [.7, .55, .28], 1], [new THREE.SphereGeometry(.028, 12, 8, 0, 6.3, 0, 1.57).translate(r * .5, r * 1.85, 0), [.7, .55, .28], 1]]; }, // alarm clock
  () => { const r = span(.09, .13); return [[new THREE.SphereGeometry(r, 26, 18).translate(0, r + .09, 0), [.24, .4, .42], 0], [new THREE.TorusGeometry(r * 1.12, .007, 6, 30, 3.6).rotateZ(-1.3).translate(0, r + .09, 0), [.7, .55, .28], 1], [lathe([[0, 0], [.07, 0], [.06, .02], [.014, .03], [.014, .09]]), [.35, .22, .13], 0]]; }, // globe
  () => { const h = span(.2, .32), a = h * .24; return [[lathe([[0, 0], [a, 0], [a * .8, h * .06], [a * .3, h * .14], [a * .75, h * .4], [a * .9, h * .55], [a * .4, h * .8], [a * .5, h], [a * .42, h], [a * .3, h * .8]], 22), pick(palette), 0]]; }, // vase
  () => { const w = span(.15, .3), h = span(.1, .22), d = span(.14, .22); return [[rb(w, h, d, .006).translate(0, h / 2, 0), pick([[.42, .33, .22], [.5, .42, .3], [.26, .2, .15]]), 0], [rb(w * 1.03, .022, d * 1.03, .004).translate(0, h, 0), [.36, .27, .18], 0]]; }, // box
  () => { const h = span(.28, .4); return [[lathe([[0, 0], [.07, 0], [.06, .02], [.015, .04], [.018, h * .55]]), [.6, .46, .24], 1], [lathe([[.12, 0], [.07, h * .42]]).translate(0, h * .52, 0), pick([[.6, .5, .34], [.4, .18, .15], [.3, .38, .32]]), 0]]; }, // lamp
  () => { const c = pick(palette); return [[rb(.17, .1, .07, .012).translate(0, .06, 0), [.09, .09, .09], 0], [new THREE.CylinderGeometry(.036, .04, .06, 22).rotateX(1.57).translate(0, .06, .06), [.5, .5, .5], 1], [new THREE.CylinderGeometry(.028, .028, .004, 22).rotateX(1.57).translate(0, .06, .092), [.1, .14, .2], 2], [rb(.06, .022, .05, .004).translate(0, .12, 0), c, 1]]; }, // camera
  () => { const c = pick([[.72, .62, .5], [.8, .72, .62]]), k = pick(palette); return [[lathe([[0, .0], [.075, 0], [.05, .13], [.02, .15]]), k, 0], [new THREE.SphereGeometry(.05, 18, 14).translate(0, .195, 0), c, 0], [new THREE.SphereGeometry(.054, 18, 10, 0, 6.3, 0, 1.3).translate(0, .2, -.006), [.16, .09, .06], 0], [new THREE.SphereGeometry(.007, 8, 6).translate(-.018, .2, .046), [.02, .02, .02], 2], [new THREE.SphereGeometry(.007, 8, 6).translate(.018, .2, .046), [.02, .02, .02], 2]]; }, // doll
  () => { const n = 4 + Math.floor(rnd() * 5), o = []; let x = -n * .019; for (let i = 0; i < n; i++) { const w = span(.025, .05), h = span(.17, .25), g = rb(w, h, .15, .004); g.rotateZ(i === n - 1 ? -.22 : 0); g.translate(x + w / 2, h / 2, 0); o.push([g, pick(palette), 0]); x += w; } return o; }, // row of books
  () => [[lathe([[0, 0], [.09, 0], [.095, .11], [.09, .11], [.085, .012], [0, .012]]), [.5, .52, .5], 1], [new THREE.TorusGeometry(.085, .006, 6, 24, 3.14).translate(0, .11, 0), [.4, .4, .38], 1]], // pot
];

// a small set of builders tied to one scene
export function makeKit(scene) {
  const M = materials();
  const mesh = (g, m, x = 0, y = 0, z = 0, p = scene, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; p.add(o); return o; };
  const box = (w, h, d, m, x, y, z, p, r = .008) => mesh(r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 3, h / 3, d / 3)) : new THREE.BoxGeometry(w, h, d), m, x, y, z, p);
  const cyl = (a, b, h, m, x, y, z, p, s = 24) => mesh(new THREE.CylinderGeometry(a, b, h, s), m, x, y, z, p);
  const ball = (r, m, x, y, z, p, s = 20) => mesh(new THREE.SphereGeometry(r, s, s * .75 | 0), m, x, y, z, p);
  const plane = (w, h, m, x, y, z, rx = 0, ry = 0, p, cast = false) => { const o = mesh(new THREE.PlaneGeometry(w, h), m, x, y, z, p, cast); o.rotation.set(rx, ry, 0, 'YXZ'); return o; };
  const group = (x = 0, y = 0, z = 0, ry = 0, p = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
  // a page lying about somewhere
  const page = (x, y, z, ry = 0, flat = true, p = scene) => { const t = card(256, 340, (c, w, h) => { c.fillStyle = '#dcd6c0'; c.fillRect(0, 0, w, h); c.fillStyle = '#2b2824'; for (let i = 0; i < 17; i++) c.fillRect(26, 34 + i * 17, 60 + rnd() * 140, 4); c.strokeStyle = '#b3261e'; c.lineWidth = 5; c.beginPath(); c.ellipse(120, 150, 90, 24, -.1, 0, 7); c.stroke(); }); const m = mesh(new THREE.PlaneGeometry(.2, .27), std({ map: t }, { roughness: .95, side: THREE.DoubleSide }), x, y, z, p, false); m.rotation.set(flat ? -Math.PI / 2 : 0, flat ? 0 : ry, flat ? ry : 0, 'YXZ'); return m; };
  const text = (str, w, h, { font = '700 90px "Stardos Stencil", serif', fg = '#e4dcc0', bg = null, size = [1024, 256], lines = 1, mat = {} } = {}) => { const t = card(size[0], size[1], (x, W, H) => { if (bg) { x.fillStyle = bg; x.fillRect(0, 0, W, H); } x.fillStyle = fg; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; const L = str.split('\n'); L.forEach((l, i) => x.fillText(l, W / 2, H * (i + .5) / L.length, W * .94)); }); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), std({ map: t, emissiveMap: t }, { transparent: !bg, roughness: .8, ...mat, emissive: 0xffffff, emissiveIntensity: .45 })); };
  const junk = (parent, spots) => {
    const L = [[], [], []];
    for (const [x, y, z, ry, tip = 0, only] of spots) for (const [g, c, k] of (only != null ? kinds[only] : pick(kinds))()) {
      const t = tint(g, c); if (tip) t.rotateZ(tip).translate(0, .06, 0); t.rotateY(ry); t.translate(x, y, z); for (const n of Object.keys(t.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(n)) t.deleteAttribute(n); L[k].push(t);
    }
    [M.junk, M.junkMetal, M.junkGlass].forEach((m, i) => { if (L[i].length) mesh(mergeGeometries(L[i]), m, 0, 0, 0, parent, i < 2); });
  };
  // bake everything that never moves into a few big meshes
  const bake = (parents, still) => {
    const moving = new Set(still);
    scene.updateMatrixWorld(true);
    for (const parent of parents) {
    const bins = new Map(), gone = [];
    const visit = o => { if (moving.has(o)) return; for (const c of o.children) visit(c); if (!o.isMesh || moving.has(o.material) || o.isInstancedMesh) return; const k = o.material.uuid + o.castShadow + o.receiveShadow; if (!bins.has(k)) bins.set(k, { m: o.material, cast: o.castShadow, rec: o.receiveShadow, g: [] }); let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const n of Object.keys(g.attributes)) if (!(n === 'position' || n === 'normal' || n === 'uv' || (n === 'color' && o.material.vertexColors))) g.deleteAttribute(n); g.clearGroups(); g.morphAttributes = {}; g.applyMatrix4(o.matrixWorld); bins.get(k).g.push(g); gone.push(o); };
    visit(parent); for (const o of gone) { o.geometry.dispose(); if (o.children.length) { o.geometry = new THREE.BufferGeometry(); } else o.removeFromParent(); }
    for (const b of bins.values()) { const m = new THREE.Mesh(mergeGeometries(b.g), b.m); m.castShadow = b.cast; m.receiveShadow = b.rec; parent.add(m); }
  }
  };
  return { M, mesh, box, cyl, ball, plane, group, page, text, junk, bake };
}

/* ---------- solid things: boxes on the floor plan ---------- */
export const hits = (x, z, r, list) => list.some(c => { const dx = x - clamp(x, c.x0, c.x1), dz = z - clamp(z, c.z0, c.z1); return dx * dx + dz * dz < r * r; });
export const push = (p, r, list) => { for (let n = 0; n < 3; n++) for (const c of list) { const nx = clamp(p.x, c.x0, c.x1), nz = clamp(p.z, c.z0, c.z1); let dx = p.x - nx, dz = p.z - nz; const d = Math.hypot(dx, dz); if (d >= r) continue; if (d > 1e-5) { p.x = nx + dx / d * r; p.z = nz + dz / d * r; } else { const o = [[p.x - c.x0, -1, 0], [c.x1 - p.x, 1, 0], [p.z - c.z0, 0, -1], [c.z1 - p.z, 0, 1]].sort((a, b) => a[0] - b[0])[0]; p.x += o[1] * (o[0] + r); p.z += o[2] * (o[0] + r); } } };
export const clear = (ax, az, bx, bz, list) => { for (const c of list) { if (!c.tall) continue; let t0 = 0, t1 = 1; const dx = bx - ax, dz = bz - az; let hit = true; for (const [o, d, lo, hi] of [[ax, dx, c.x0, c.x1], [az, dz, c.z0, c.z1]]) { if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) { hit = false; break; } } else { let a = (lo - o) / d, b = (hi - o) / d; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) { hit = false; break; } } } if (hit) return false; } return true; };

export const wall = (x0, x1, z0, z1, tall = true, o = {}) => ({ x0, x1, z0, z1, tall, ...o });
