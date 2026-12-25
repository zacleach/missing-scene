// Extras: townsfolk with blank heads, and anyone else who stands about in the background.
import * as THREE from 'three';
import { materials, mergeGeometries, tint, lathe, fbm } from './kit.js';

const clean = g => { for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(n)) g.deleteAttribute(n); return g; };
export function makePerson({ coat = [.25, .24, .3], hat = 0, scarf = [.5, .15, .13], skin = [.74, .7, .62], sit = false, tall = 1, arms = 0 } = {}) {
  const M = materials(), root = new THREE.Group(), B = [];
  const body = lathe(sit ? [[.19, 0], [.21, .2], [.19, .4], [.15, .55], [.06, .62], [0, .62]] : [[.24, .28], [.23, .5], [.19, .85], [.2, 1.1], [.17, 1.33], [.07, 1.42], [0, 1.42]], 28), p = body.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), k = 1 + (.07 * Math.sin(a * 7 + 1) + .04 * Math.sin(a * 13)) * Math.max(0, 1 - y); p.setXYZ(i, x * k * 1.1, y, z * k * .82); } body.computeVertexNormals();
  B.push(tint(body, coat));
  const up = sit ? .38 : 0, top = sit ? .62 : 1.42;
  for (const s of [-1, 1]) {
    if (!sit) { B.push(tint(new THREE.CapsuleGeometry(.055, .3, 6, 12).translate(s * .09, .24, 0), [.1, .1, .12]), tint(new THREE.CapsuleGeometry(.05, .1, 6, 12).rotateX(1.57).translate(s * .09, .05, .05), [.06, .05, .05])); }
    else B.push(tint(new THREE.CapsuleGeometry(.07, .34, 6, 12).rotateX(1.57).translate(s * .1, .1, .24), [.12, .12, .15]), tint(new THREE.CapsuleGeometry(.05, .34, 6, 12).translate(s * .1, -.16, .46), [.12, .12, .15]));
    const sh = top - .14; const A = new THREE.CapsuleGeometry(.052, .5, 6, 14).translate(0, -.27, 0); A.rotateX(sit ? -.75 : arms); A.rotateZ(s * .13); A.translate(s * .2, sh, 0); B.push(tint(A, coat));
    const h = new THREE.SphereGeometry(.05, 14, 10).translate(0, -.6, 0); h.rotateX(sit ? -.75 : arms); h.rotateZ(s * .13); h.translate(s * .2, sh, 0); B.push(tint(h, [.16, .12, .1]));
  }
  if (scarf) B.push(tint(new THREE.TorusGeometry(.085, .04, 10, 24).rotateX(1.5).translate(0, top + .02, .01), scarf), tint(new THREE.BoxGeometry(.075, .3, .03).translate(.05, top - .14, .15), scarf));
  const bm = new THREE.Mesh(mergeGeometries(B.map(clean)), M.junk); bm.castShadow = bm.receiveShadow = true; root.add(bm);
  const head = new THREE.Group(); head.position.y = top + .05; root.add(head); const hg = new THREE.SphereGeometry(.112, 30, 24), q = hg.attributes.position;
  for (let i = 0; i < q.count; i++) { let x = q.getX(i), y = q.getY(i), z = q.getZ(i); const f = Math.max(0, z / .112), n = (fbm(x * 40 + 9, y * 40 + z * 20 + 9, 64, 3) - .5) * .006, nose = .022 * Math.exp(-(x * x) / .0003 - (y + .004) ** 2 / .0009) * f, eye = -.016 * (Math.exp(-((x - .04) ** 2 + (y - .024) ** 2) / .0005) + Math.exp(-((x + .04) ** 2 + (y - .024) ** 2) / .0005)) * f; const k = 1 + (n + nose + eye) / .112; q.setXYZ(i, x * k * .86, y * k * 1.18 + .13, z * k * .97); }
  hg.computeVertexNormals(); const H = [tint(hg, skin)];
  if (hat === 1) H.push(tint(lathe([[.2, .2], [.2, .212], [.115, .222], [.11, .3], [.09, .33], [0, .32]], 30), [.13, .11, .1]));
  if (hat === 2) H.push(tint(new THREE.SphereGeometry(.125, 24, 12, 0, 6.3, 0, 1.5).translate(0, .16, -.008), scarf || [.3, .3, .4]), tint(new THREE.SphereGeometry(.035, 12, 10).translate(0, .3, 0), [.8, .78, .7]), tint(new THREE.TorusGeometry(.112, .022, 8, 26).rotateX(1.57).translate(0, .17, -.006), [.8, .78, .7]));
  if (hat === 3) H.push(tint(new THREE.CylinderGeometry(.095, .1, .075, 26).translate(0, .29, 0), [.5, .1, .09]), tint(new THREE.TorusGeometry(.1, .008, 6, 26).rotateX(1.57).translate(0, .262, 0), [.75, .58, .25]));
  if (hat === 0) { const hr = new THREE.SphereGeometry(.12, 24, 14, 0, 6.3, 0, 1.75).rotateX(-.45).translate(0, .15, -.012); H.push(tint(hr, [.16, .1, .07])); }
  const hm = new THREE.Mesh(mergeGeometries(H.map(clean)), M.junk); hm.castShadow = hm.receiveShadow = true; head.add(hm); root.scale.setScalar(tall);
  return { root, head };
}

export function snowfall(scene, { n = 1600, x = 18, y = 9, z = 8, size = .035, wind = .3, color = 0xdfeaf5, opacity = .8 } = {}) {
  const a = new Float32Array(n * 3), v = []; for (let i = 0; i < n; i++) { a.set([(Math.random() * 2 - 1) * x, Math.random() * y, (Math.random() * 2 - 1) * z], i * 3); v.push([Math.random() * 6.28, .7 + Math.random() * .7]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const c = document.createElement('canvas'); c.width = c.height = 32; const k = c.getContext('2d'), q = k.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(1, '#fff0'); k.fillStyle = q; k.fillRect(0, 0, 32, 32);
  const p = new THREE.Points(g, new THREE.PointsMaterial({ size, map: new THREE.CanvasTexture(c), transparent: true, opacity, depthWrite: false, color })); p.frustumCulled = false; scene.add(p);
  return (dt, t) => { const A = g.attributes.position; for (let i = 0; i < n; i++) { let X = A.getX(i) + (wind + Math.sin(t + v[i][0]) * .25) * dt, Y = A.getY(i) - v[i][1] * dt; if (Y < 0) Y = y; if (X > x) X = -x; A.setX(i, X); A.setY(i, Y); } A.needsUpdate = true; };
}
