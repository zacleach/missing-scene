// Scene 64. Match cuts. The viewfinder has a drawing in it. Somewhere in the room, broken bits line up into the same
// drawing. Stand there, cut, and you are in the next place, where that shape is a real thing.
import * as THREE from 'three';
import { V, clamp, damp, lerp, rand, smooth, wall, std, basic, card, makeKit, rnd, span, pick, tint, mergeGeometries } from './kit.js';
import { velvet, brick, wood } from './textures.js';
import { makePerson, snowfall } from './people.js';
import { makePuppet } from './puppet.js';

const arc = (cx, cy, r, a = 0, b = 6.283, n = 18, sy = 1) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r * sy]; });
// drawings, in units of "how far sideways for each step forwards"
const DOOR = [[[-.2, -.42], [-.2, .3], [.2, .3], [.2, -.42], [-.2, -.42]], [[-.14, -.42], [-.14, .24], [.08, .16], [.08, -.5], [-.14, -.42]], arc(.03, -.14, .018, 0, 6.283, 6), arc(.4, .36, .085)];
const HAND = [[[-.1, -.44], [-.12, -.2], [-.25, -.06], [-.31, .06], [-.27, .1], [-.13, -.02], [-.15, .3], [-.11, .34], [-.075, .3], [-.06, .04], [-.045, .38], [0, .42], [.035, .38], [.035, .04], [.065, .35], [.105, .37], [.135, .32], [.115, .02], [.16, .2], [.2, .21], [.215, .16], [.17, -.12], [.12, -.24], [.12, -.44]]];
const FACE = [arc(0, 0, .3, 0, 6.283, 26, 1.42), arc(-.11, .09, .05, 0, 6.283, 12), arc(.12, .09, .085, 0, 6.283, 16), [[0, .06], [-.03, -.08], [.03, -.09]], [[-.13, -.2], [.13, -.2], [.13, -.29], [-.13, -.29], [-.13, -.2]], [[-.06, -.2], [-.06, -.29]], [[.0, -.2], [.0, -.29]], [[.06, -.2], [.06, -.29]]];

export function reel3(K) {
  const { S: Z, P, cam, sound, tape, line } = K, scene = new THREE.Scene(), k = makeKit(scene), { M, box, cyl, ball, plane, mesh, group } = k;
  const S = { place: 0, up: false, fit: 0, raised: 0, gust: 0, end: 0, noise: 0, told: 0 };
  const A = group(), B = group(), C = group(), D = group(); let cols = [[], [], [], []];
  const wire = new THREE.MeshBasicMaterial({ color: 0xfff1c8 });
  // break a drawing into rods that only join up when seen from one eye
  const shatter = (shape, eye, yaw, pitch, near, far, mat, parent, thick = .0052, cut = .16) => {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ')), L = [], ray = (x, y, d) => V(x, y, -1).multiplyScalar(d).applyQuaternion(q).add(eye);
    for (const s of shape) for (let i = 0; i < s.length - 1; i++) { const [a, b] = [s[i], s[i + 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(len / cut)); for (let j = 0; j < n; j++) { const t0 = j / n - .012, t1 = (j + 1) / n + .012, d0 = span(near, far), d1 = clamp(d0 + span(-1.6, 1.6), near, far), p0 = ray(lerp(a[0], b[0], t0), lerp(a[1], b[1], t0), d0), p1 = ray(lerp(a[0], b[0], t1), lerp(a[1], b[1], t1), d1), v = p1.clone().sub(p0), g = new THREE.CylinderGeometry(thick * d1, thick * d0, v.length(), 7); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), v.normalize())); g.translate((p0.x + p1.x) / 2, (p0.y + p1.y) / 2, (p0.z + p1.z) / 2); L.push(g); } }
    const m = mesh(mergeGeometries(L), mat, 0, 0, 0, parent, false); return m;
  };
  const shots = [
    { shape: DOOR, eye: V(5.75, 1.62, .6), yaw: .72, pitch: .12, lift: 0 },
    { shape: HAND, eye: V(-3.6, 1.62, 3.4), yaw: -.62, pitch: .1, lift: 0 },
    { shape: FACE, eye: V(3.05, 3.07, 2.3), yaw: .7, pitch: -.02, lift: 1.45 },
  ];

  /* ---------- the picture house ---------- */
  { const red = std(velvet([4, 1], [.62, .07, .07]), { roughness: .95, bumpScale: 6, side: THREE.DoubleSide }), gold = M.brass, wallm = std(velvet([5, 1], [.2, .06, .08]), { roughness: 1, bumpScale: 5 }), carpet = std({}, { color: 0x2a0d10, roughness: 1 });
    plane(15, 24, carpet, 0, 0, 0, -Math.PI / 2, 0, A); plane(15, 24, std({}, { color: 0x0c0708, roughness: 1 }), 0, 7.4, 0, Math.PI / 2, 0, A); for (const s of [-1, 1]) { plane(24, 7.4, wallm, s * 7.2, 3.7, 0, 0, -s * Math.PI / 2, A); for (let i = 0; i < 6; i++) { box(.24, 7.4, .5, M.dark, s * 7.1, 3.7, -9 + i * 3.6, A); const l = mesh(new THREE.SphereGeometry(.13, 16, 10, 0, 6.3, 0, 1.6), basic(0xffb765), s * 6.88, 2.7, -7.2 + i * 3.6, A, false); l.rotation.z = s * .4; } }
    plane(14.6, 7.4, wallm, 0, 3.7, 11, 0, Math.PI, A); plane(14.6, 7.4, M.black, 0, 3.7, -11, 0, 0, A); box(11, .8, 2.2, M.dark, 0, .4, -9.9, A); for (const s of [-1, 1]) { const c = box(2.4, 6.6, .3, red, s * 5.2, 3.9, -9.2, A, 0); } box(13, 1.1, .34, red, 0, 6.6, -9.1, A, 0); box(13, .1, .4, gold, 0, 6.02, -9.1, A);
    const seatG = []; const seat = (x, z) => { for (const [w, h, d, X, Y, D2, c] of [[.5, .5, .1, 0, .72, .22, [.42, .05, .06]], [.5, .1, .42, 0, .44, 0, [.42, .05, .06]], [.06, .3, .4, -.28, .52, 0, [.2, .12, .07]], [.06, .3, .4, .28, .52, 0, [.2, .12, .07]], [.4, .4, .06, 0, .2, .1, [.06, .05, .05]]]) { const g = new THREE.BoxGeometry(w, h, d, 1, 1, 1); if (Y === .72) g.rotateX(.14); g.translate(x + X, Y, z + D2); seatG.push(tint(g, c)); } };
    const rows = []; for (let r = 0; r < 8; r++) { const z = -4.6 + r * 1.42; rows.push(z); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) seat(s * (1.25 + i * .58), z); cols[0].push(wall(-4.5, -.92, z - .24, z + .34, false), wall(.92, 4.5, z - .24, z + .34, false)); } mesh(mergeGeometries(seatG), M.junk, 0, 0, 0, A);
    cols[0].push(wall(-9, -6.95, -12, 12), wall(6.95, 9, -12, 12), wall(-8, 8, -12, -8.75), wall(-8, 8, 10.7, 12));
    S.screenTex = card(640, 360, x => { x.fillStyle = '#a9b3aa'; x.fillRect(0, 0, 640, 360); }); plane(7.6, 4.3, basic(0xffffff, { map: S.screenTex }), 0, 3.5, -9.35, 0, 0, A);
    const cone = mesh(new THREE.ConeGeometry(4, 19.6, 40, 1, true), new THREE.MeshBasicMaterial({ color: 0xbfd0c6, transparent: true, opacity: .035, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), 0, 4.4, .55, A, false); cone.rotation.x = Math.PI / 2 + .05; cone.scale.set(1, 1, .56); S.cone = cone;
    const L = new THREE.PointLight(0xc4d6cc, 34, 22, 1.4); L.position.set(0, 3.6, -7.6); A.add(L); S.scrL = L; A.add(new THREE.HemisphereLight(0xffc79a, 0x1a0d0e, .42)); for (const s of [-1, 1]) { const w = new THREE.PointLight(0xff9a4e, 9, 9, 1.7); w.position.set(s * 6.2, 2.7, 2); A.add(w); }
    S.aud = []; const spots = [[-3, 1], [-1.83, 1], [2.41, 2], [3.57, 2], [-4.15, 3], [1.25, 4], [1.83, 4], [-2.41, 5], [-1.25, 6], [3, 6], [-3.57, 7], [2.41, 7]]; for (const [x, r] of spots) { const p = makePerson({ sit: true, coat: pick([[.2, .2, .26], [.3, .2, .16], [.18, .24, .22], [.34, .3, .24]]), hat: pick([0, 0, 1, 2]), scarf: rnd() < .5 ? [.5, .15, .13] : null }); p.root.position.set(x, .5, rows[r] - .02); p.root.rotation.y = Math.PI; A.add(p.root); S.aud.push(p); }
    const s0 = shots[0]; shatter(DOOR, s0.eye, s0.yaw, s0.pitch, 3.2, 9.2, wire, A, .0046);
    for (const [x, z] of [[-5.75, -3.2], [0, 2.4], [5.75, .6], [0, -6.8], [-5.75, 6], [5.75, 8]]) mark(x, z, 0, A);
  }
  function mark(x, z, y, p) { const m = std({}, { color: 0xd8372c, roughness: .6, emissive: 0x7a140d }); const g = group(x, y + .012, z, rnd() * 3, p); box(.36, .006, .06, m, 0, 0, 0, g, 0); box(.06, .006, .3, m, 0, 0, .15, g, 0); }

  /* ---------- the wood ---------- */
  S.trees = []; { const sn = std({ map: M.snow.map, bumpMap: M.snow.bumpMap }, { color: 0xc2d2de, roughness: 1 }), bark = std(wood([2, 5], [.24, .2, .18]), { roughness: 1, bumpScale: 5 }); const g = new THREE.PlaneGeometry(40, 40, 60, 60), q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, Math.sin(q.getX(i) * .9) * .05 + Math.sin(q.getY(i) * 1.3) * .05); g.computeVertexNormals(); mesh(g, sn, 0, 0, 0, B, false).rotation.x = -Math.PI / 2;
    const L = []; const limb = (a, b, r0, r1) => { const v = b.clone().sub(a), c = new THREE.CylinderGeometry(r1, r0, v.length(), 7); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), v.clone().normalize())); c.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); L.push(c); };
    const e = shots[1].eye, dir = [-Math.sin(shots[1].yaw), -Math.cos(shots[1].yaw)]; for (let i = 0, n = 0; i < 400 && n < 58; i++) { const a = rnd() * 6.283, r = span(4.5, 15), x = Math.cos(a) * r, z = Math.sin(a) * r, vx = x - e.x, vz = z - e.z, t = vx * dir[0] + vz * dir[1], off = Math.abs(vx * dir[1] - vz * dir[0]); if (t > 0 && t < 10 && off < t * .46 + .5) continue; if (Math.hypot(vx, vz) < 1.3) continue; n++; const h = span(6, 9), rr = span(.13, .3), top = V(x + span(-.5, .5), h, z + span(-.5, .5)); limb(V(x, -.1, z), top, rr, rr * .4); for (let b = 0; b < 7; b++) { const y = span(1.9, h - .5), p = V(x, 0, z).lerp(top, y / h); p.y = y; const c = rnd() * 6.283, l = span(.7, 2), m = V(p.x + Math.cos(c) * l * .6, y + span(.1, .5), p.z + Math.sin(c) * l * .6), f = V(p.x + Math.cos(c + .3) * l, y + span(.3, 1.1), p.z + Math.sin(c + .3) * l); limb(p, m, .04, .025); limb(m, f, .025, .008); } cols[1].push(wall(x - rr, x + rr, z - rr, z + rr)); }
    mesh(mergeGeometries(L), bark, 0, 0, 0, B); cols[1].push(wall(-20, -11, -20, 20), wall(11, 20, -20, 20), wall(-20, 20, -20, -11), wall(-20, 20, 11, 20));
    S.sway = shatter(HAND, e, shots[1].yaw, shots[1].pitch, 3, 8.5, std({}, { color: 0x15100e, roughness: 1 }), B, .0075);
    // the door you came through, standing in the snow where the drawing said it would be
    const f = shots[0], q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0)); const dg = group(0, 0, -.2, 0, B); box(.12, 2.3, .16, M.oak, -.52, 1.15, 0, dg); box(.12, 2.3, .16, M.oak, .52, 1.15, 0, dg); box(1.2, .14, .2, M.oak, 0, 2.3, 0, dg); const lf = group(-.46, 0, 0, -.6, dg); box(.92, 2.2, .05, M.cloth, .46, 1.12, 0, lf); ball(.04, M.brass, .84, 1.05, .06, lf); cols[1].push(wall(-.6, .6, -.35, -.05, false));
    mesh(new THREE.CircleGeometry(1.1, 40), basic(0xf1f4e6, { fog: false }), 5.2, 8.6, -15, B, false); B.add(new THREE.HemisphereLight(0x9ab8d4, 0x5a6a78, 1.35)); const m = new THREE.DirectionalLight(0xc6dcf4, 1.6); m.position.set(6, 10, -14); B.add(m);
    for (const [x, z] of [[4.4, 2.8], [-3.6, 3.4], [2.6, -4.6], [-4.8, -2.6], [.4, 4.6]]) { cyl(.34, .4, .36, bark, x, .1, z, B); cyl(.33, .33, .02, M.pale, x, .29, z, B); mark(x, z, .3, B); }
    S.hunt = [[7, -6], [-7.5, -5], [8, 6.5]].map(([x, z], i) => { const p = makePuppet(); p.root.position.set(x, 0, z); p.root.scale.setScalar(1.05); p.pose(i + 1); B.add(p.root); return { p, x, z, x0: x, z0: z }; });
    S.snowB = snowfall(B, { x: 11, z: 11, y: 8, n: 1500, size: .045, wind: .9 }); S.pts = B.children[B.children.length - 1];
  }

  /* ---------- the workbench, at the size a puppet sees it ---------- */
  { const top = std(wood([3, 3], [.5, .36, .22]), { roughness: .7, bumpScale: 5 }); plane(34, 30, top, 0, 0, 0, -Math.PI / 2, 0, C); const bk = std(brick([2, 1], [.34, .36, .36]), { roughness: 1 }); plane(60, 34, bk, 0, 10, -17, 0, 0, C);
    const tin = (x, z, r, h, c) => { cyl(r, r, h, std({}, { color: c, roughness: .4, metalness: .3 }), x, h / 2, z, C, 40); cyl(r * 1.03, r * 1.03, .14, M.metal, x, h, z, C, 40); cyl(r * .9, r * .9, .02, std({}, { color: c, roughness: .15 }), x, h + .06, z, C, 40); cols[2].push(wall(x - r * .88, x + r * .88, z - r * .88, z + r * .88)); };
    tin(-6.5, -5, 2.1, 5, 0x7a1f1a); tin(-1.6, -8.5, 1.7, 3.6, 0x2c4a52); tin(7.8, -6.5, 2.3, 6, 0xc9b98a); tin(-8.6, 4, 1.6, 3.2, 0x39482e);
    const book = (x, z, w, d, h, y, ry, c) => { const g = group(x, y, z, ry, C); box(w, .12, d, std({}, { color: c, roughness: .7 }), 0, .06, 0, g, .03); box(w, .12, d, std({}, { color: c, roughness: .7 }), 0, h - .06, 0, g, .03); box(w - .2, h - .2, d - .2, M.pale, .05, h / 2, 0, g, 0); };
    book(3.2, 2.2, 3.4, 4.6, .5, 0, 0, 0x6a1f22); book(3.15, 2.3, 2.9, 3.6, .5, .5, 0, 0x23424a); book(3.1, 2.3, 2.3, 2.4, .45, 1, 0, 0x5a4a22);
    const pencil = (x, z, l, ry, c) => { const g = group(x, .28, z, ry, C); const b = cyl(.28, .28, l, std({}, { color: c, roughness: .5 }), 0, 0, 0, g, 6); b.rotation.z = Math.PI / 2; const t = mesh(new THREE.ConeGeometry(.28, .9, 6), M.pale, l / 2 + .45, 0, 0, g); t.rotation.z = -Math.PI / 2; const n = mesh(new THREE.ConeGeometry(.1, .32, 6), M.black, l / 2 + .75, 0, 0, g); n.rotation.z = -Math.PI / 2; };
    pencil(-3, 4.6, 7, .4, 0xc4962c); cols[2].push(wall(-6, 0, 4.1, 5.1, false)); pencil(1, -4.4, 6, -.25, 0xa3261c); cols[2].push(wall(-2, 4.2, -5, -3.9, false));
    { const g = group(-4.4, .02, .6, .5, C); for (let i = 0; i < 2; i++) { const t = mesh(new THREE.TorusGeometry(.5, .09, 10, 30), M.metal, i ? 1.1 : 0, .1, 0, g); t.rotation.x = 1.57; } const b1 = box(4, .06, .34, M.metal, 2.6, .1, .3, g, .02), b2 = box(4, .06, .34, M.metal, 2.6, .16, -.3, g, .02); b1.rotation.y = .16; b2.rotation.y = -.16; } // scissors
    { const g = group(5.6, 1.02, -1.6, 0, C), r = std({}, { color: 0x7a1f1a, roughness: .9 }); cyl(1, 1, .16, M.pale, 0, -.94, 0, g, 40); cyl(1, 1, .16, M.pale, 0, .94, 0, g, 40); const c = cyl(.8, .8, 1.7, r, 0, 0, 0, g, 40); cols[2].push(wall(4.75, 6.45, -2.4, -.8)); } // cotton
    for (let i = 0; i < 26; i++) { const x = span(-9, 9), z = span(-9, 7), g = group(x, .05, z, rnd() * 6, C); const b = cyl(.05, .05, .5, M.metal, 0, 0, .25, g, 8); b.rotation.x = 1.57; cyl(.13, .13, .05, M.metal, 0, 0, 0, g, 12).rotation.x = 1.57; }
    cols[2].push(wall(-20, -10.5, -20, 20), wall(10.5, 20, -20, 20), wall(-20, 20, -20, -10.5), wall(-20, 20, 8.5, 20));
    const s = shots[2]; shatter(FACE, s.eye, s.yaw, s.pitch, 3.4, 10.5, std({}, { color: 0xe8c26a, roughness: .3, metalness: .4, emissive: 0x5a4210 }), C, .0056, .12);
    C.add(new THREE.HemisphereLight(0xffdca8, 0x2a1c12, .7)); const l = new THREE.SpotLight(0xffd79a, 900, 60, .7, .5, 1.7); l.position.set(4, 19, 3); l.target.position.set(0, 0, -1); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -.0006; l.shadow.normalBias = .04; C.add(l, l.target); S.lamp = l;
    const big = makePuppet({ simple: true }), h = big.arms[0].h; h.removeFromParent(); S.giant = group(-5, 0, -7.5, 0, C); h.position.set(0, 2.75, 0); h.rotation.set(0, 0, 0); h.scale.setScalar(9); S.giant.add(h); S.gh = big.arms[0].fingers; cyl(.14, .14, 40, M.pale, 0, 22.4, 0, S.giant, 10); S.gx = -5; S.gz = -7.5; for (const j of S.gh) j.forEach((n, i) => { n.rotation.x = i ? -.42 : .32; });
  }

  /* ---------- the last cut: the face ---------- */
  { D.add(new THREE.HemisphereLight(0x8898a0, 0x000000, .1)); const l = new THREE.PointLight(0xffe0b0, 3.4, 9, 1.6); l.position.set(.7, 2.1, 1); D.add(l); S.fl = l; S.face = makePuppet(); S.face.root.position.set(0, 0, -.55); S.face.pose(0); S.face.spine.rotation.x = 0; S.face.neck.rotation.set(-.12, 0, 0); S.face.string(); D.add(S.face.root); }

  const looks = [[0x050304, .012, () => K.grade(1.02, .012, .004, 1.02, .012)], [0x8fa6b8, .075, () => K.grade(.62, -.03, .0, 1, .02)], [0x1a120c, .016, () => K.grade(1.0, .012, -.016, 1.02, .012)], [0x000000, .06, () => K.grade(.7, 0, 0, 1, .0)]];
  const setPlace = n => { S.place = n; [A, B, C, D].forEach((g, i) => { g.visible = i === n; }); scene.background = new THREE.Color(looks[n][0]); scene.fog = new THREE.FogExp2(looks[n][0], looks[n][1]); looks[n][2](); lower(); };

  /* ---------- the viewfinder ---------- */
  const ui = K.$('ui'); let svg = null;
  const raise = () => { S.up = true; S.raised++; if (S.place === 1 && !S.warned) { S.warned = 1; K.dir('They walk when you do that.'); } const s = shots[S.place]; if (!s) return; const h = innerHeight, w = innerWidth, f = h / 2 / Math.tan(cam.fov * Math.PI / 360), pt = ([x, y]) => `${(w / 2 + x * f).toFixed(1)},${(h / 2 - y * f).toFixed(1)}`; const fw = Math.min(w * .46, h * .84 * .66 * 1.4), fh = h * .43; ui.innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><path d="M0 0H${w}V${h}H0Z M${w / 2 - fw} ${h / 2 - fh}V${h / 2 + fh}H${w / 2 + fw}V${h / 2 - fh}Z" fill="#000" fill-opacity=".8" fill-rule="evenodd"/><rect x="${w / 2 - fw}" y="${h / 2 - fh}" width="${fw * 2}" height="${fh * 2}" fill="none" stroke="#e6e6d6" stroke-width="2"/><g id="draw" fill="none" stroke="#d43a2f" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${s.shape.map(l => `<polyline points="${l.map(pt).join(' ')}"/>`).join('')}</g></svg>`; svg = ui.querySelector('#draw'); sound.play('button', { v: .6, bus: 'tape', rate: 1.3 }); };
  const lower = () => { S.up = false; ui.replaceChildren(); svg = null; };
  const fit = () => { const s = shots[S.place]; if (!s) return 0; const d = cam.position.distanceTo(s.eye), dy = Math.abs(Math.atan2(Math.sin(P.yaw - s.yaw), Math.cos(P.yaw - s.yaw))), dp = Math.abs(P.pitch - s.pitch); S.d = d; S.da = dy + dp; return clamp(1 - Math.max(0, d - .1) / .42, 0, 1) * clamp(1 - Math.max(0, dy + dp - .02) / .1, 0, 1); };
  const cut = () => {
    const n = S.place + 1; Z.tear = 1; sound.play('tear2', { v: .6, bus: 'tape' }); sound.play('sting' + n, { v: .4, bus: 'tape', rate: .8 }); K.done(); K.hush();
    if (n === 1) { P.p.set(-.35, 1.62, 3.1); P.yaw = -.08; P.pitch = -.02; setPlace(1); K.dir('There. You see it now.'); }
    if (n === 2) { P.p.set(-1.8, 1.62, 6.2); P.yaw = .25; P.pitch = .16; setPlace(2); K.dir('Softly.'); }
    if (n === 3) { P.p.set(0, 1.62, 1); setPlace(3); S.end = .001; P.still = true; }
  };
  const things = [{ p: () => cam.position.clone().addScaledVector(K.fwd, 1), r: 1.5, wide: true, on: () => S.up && S.fit > .55, label: 'Cut', do: cut }];
  const caught = why => { sound.play('sting1', { v: 1, bus: 'tape' }); sound.play('slam', { v: 1, bus: 'tape' }); const n = S.place; lower(); K.slate('CUT', why, () => { if (n === 1) { P.p.set(-.35, 1.62, 3.1); P.yaw = -.08; for (const h of S.hunt) { h.x = h.x0; h.z = h.z0; } } else { P.p.set(-1.8, 1.62, 6.2); P.yaw = .25; S.gx = -5; S.gz = -7.5; } setPlace(n); }); };
  const X = S.screenTex.ctx; let scrT = 0;
  const drawScreen = () => { const w = 640, h = 360; X.fillStyle = '#a3ada4'; X.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { X.fillStyle = `rgba(${rnd() > .5 ? '0,0,0' : '255,255,255'},${rnd() * .14})`; X.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 12); } X.strokeStyle = '#1b201c'; X.lineWidth = 5; X.lineJoin = 'round'; const j = () => (rnd() - .5) * 2.4; for (const l of DOOR) { X.beginPath(); l.forEach(([x, y], i) => { const a = w / 2 + x * 370 + j(), b = h / 2 - y * 330 + j(); i ? X.lineTo(a, b) : X.moveTo(a, b); }); X.stroke(); } S.screenTex.needsUpdate = true; };
  setPlace(0);
  return {
    scene, things, S, shots, cut, fit, setPlace, spawn: { x: 0, z: 9.2, yaw: 0, pitch: .06 }, cols: () => cols[S.place], torch: () => [7, 3, 60, 0][S.place],
    act() { if (S.place > 2) return; S.up ? lower() : raise(); }, ground: (x, z) => S.place !== 2 ? 0 : Math.abs(x - 3.1) < 1.3 && Math.abs(z - 2.3) < 1.35 ? 1.45 : Math.abs(x - 3.15) < 1.6 && Math.abs(z - 2.3) < 1.95 ? 1 : Math.abs(x - 3.2) < 1.85 && Math.abs(z - 2.2) < 2.45 ? .5 : 0,
    label: () => ['SC 64  PICTURE HOUSE', 'SC 64  WOOD', 'SC 64  BENCH', 'SC 64  INSERT, FACE'][S.place],
    goal: () => ['Red marks are where people stand. One of them is where I stood.', 'Same again. And wait for the wind.', 'I was higher up than that.'][S.place],
    enter() { line('Q to look through the viewfinder', 8); K.later(() => K.dir('You keep the viewfinder. I cannot look through it any more.'), 2.5); },
    step(run) { if (S.place === 1) sound.play('snow' + Math.floor(Math.random() * 5), { v: .6, rate: rand(.85, 1.05), at: V(P.p.x, .1, P.p.z) }); K.footstep(run, S.place === 0 ? .35 : S.place === 2 ? 1.3 : .5); S.noise = Math.min(4, S.noise + (run ? 1.5 : .62)); },
    override(dt) {
      if (!S.end) return false; S.end += dt; const e = S.end, f = S.face, h = V(0, 0, 0); f.head.getWorldPosition(h); const D0 = lerp(.86, .2, smooth(4.2, 6.4, e)); cam.position.set(h.x, h.y - lerp(0, .07, smooth(4.2, 6.4, e)), h.z + D0); cam.lookAt(h.x, h.y - lerp(0, .07, smooth(4.2, 6.4, e)), h.z); f.look(cam.position); f.jaw.rotation.x = smooth(3.3, 4.6, e) * 1.15 + (e < 3 ? Math.max(0, Math.sin(e * 9)) * .12 * (e > 1.2 ? 1 : 0) : 0); f.string(); K.torch.intensity = 0; K.hand.visible = false; S.fl.intensity = 3.4 * (Math.random() < .05 ? .2 : 1) * (1 - smooth(5.4, 6.4, e)); Z.near = smooth(3, 6, e) * .6;
      if (e > 1.2 && !S.e1) { S.e1 = 1; for (let i = 0; i < 3; i++) sound.play('knock' + i, { v: .7, rate: 1.4, bus: 'tape', delay: i * .3 }); K.$('who').textContent = 'UNDERSTUDY'; K.$('what').textContent = 'You have got my mittens on.'; K.$('say').classList.add('on'); } if (e > 3.2) K.$('say').classList.remove('on'); if (e > 3.3 && !S.e2) { S.e2 = 1; sound.play('squeak1', { v: 1, rate: .4, bus: 'tape' }); sound.play('sting3', { v: .7, rate: .7, bus: 'tape' }); } if (e > 6.6 && !S.e3) { S.e3 = 1; tape.u.fade.value = 0; K.next(); } return true;
    },
    update(dt) {
      S.fit = fit(); const q = S.fit; if (svg) svg.setAttribute('stroke', q > .55 ? '#e9f2c9' : '#d43a2f'); const warm = clamp(1 - S.d / 5, 0, 1); sound.loop('cello2', S.up ? .05 + warm * .2 + q * .25 : 0, { bus: 'tape', rate: .6 + warm * .4 + q * .2 });
      if (S.place === 0) { if ((scrT -= dt) <= 0) { scrT = .09; drawScreen(); } S.scrL.intensity = 34 * rand(.88, 1.05); for (const [i, p] of S.aud.entries()) { const to = Math.atan2(P.p.x - p.root.position.x, P.p.z - p.root.position.z) - Math.PI; const want = i < S.raised * 2 ? clamp(Math.atan2(Math.sin(to), Math.cos(to)), -2.5, 2.5) : 0; if (S.up) p.head.rotation.y = want; else p.head.rotation.y = damp(p.head.rotation.y, Math.abs(p.head.rotation.y) > .02 ? want : p.head.rotation.y, 2, dt); } sound.loop('projector', .28, { at: V(0, 4.5, 10.5) }); sound.loop('furnace', .14, { dull: 500 }); sound.loop('wind', 0); }
      else sound.loop('projector', 0);
      if (S.place === 1) {
        S.gust += dt; const g = smooth(0, 1.2, Math.sin(S.gust * .78) + .55), lull = 1 - g; S.lull = lull; S.sway.rotation.set(Math.sin(Z.t * 2.1) * .02 * g, Math.sin(Z.t * 1.6) * .045 * g, Math.sin(Z.t * 2.7) * .05 * g); S.sway.position.set(Math.sin(Z.t * 1.9) * .3 * g, Math.sin(Z.t * 3.1) * .1 * g, 0); if (g > .25) S.fit = Math.min(S.fit, .3); S.snowB(dt * (1 + g * 2.5), Z.t); sound.loop('wind', .25 + g * .75, { dull: 900, rate: .9 + g * .25 });
        let n = 0; for (const h of S.hunt) { const dx = P.p.x - h.x, dz = P.p.z - h.z, d = Math.hypot(dx, dz); if (S.up && d > .5) { const s = Math.min(d, dt * 1.05); h.x += dx / d * s; h.z += dz / d * s; h.w = (h.w || 0) + s; if (h.w > .55) { h.w = 0; h.p.pose(1 + Math.floor(rnd() * 5)); sound.play('knock' + Math.floor(rnd() * 5), { v: .6, rate: .85, at: V(h.x, .3, h.z), dull: 2200 }); } h.p.root.position.set(h.x, 0, h.z); h.p.root.rotation.y = Math.atan2(dx, dz); } if (d < 6) h.p.look(cam.position); n = Math.max(n, clamp(1 - (d - 1) / 4, 0, 1)); if (d < 1) return caught('You were not looking'); } Z.near = damp(Z.near || 0, n, 4, dt);
      }
      if (S.place === 2) {
        sound.loop('wind', 0); sound.loop('fridge', .25, { at: V(8, 4, -9) }); S.noise = Math.max(0, S.noise - dt * .75); const dx = P.p.x - S.gx, dz = P.p.z - S.gz, d = Math.hypot(dx, dz), loud = smooth(1.1, 2.6, S.noise), v = loud * 2.1; if (d > .2) { S.gx += dx / d * v * dt; S.gz += dz / d * v * dt; } S.gw = (S.gw || 0) + v * dt; const lift = Math.abs(Math.sin(S.gw * 2.2)) * .5 * loud; S.giant.position.set(S.gx, lift, S.gz); S.giant.rotation.y = damp(S.giant.rotation.y, Math.atan2(dx, dz), 2, dt); S.gh.forEach((js, f) => { const t = Z.t * (loud > .05 ? 9 : 2.2) + f * .9, a = loud > .05 ? .22 : Math.max(0, Math.sin(Z.t * .9)) * .16; js.forEach((j, i) => { j.rotation.x = (i ? -.42 : .32) + Math.max(0, Math.sin(t)) * a * (i ? -1 : 1.6); }); });
        if ((S.tap = (S.tap || 0) - dt) <= 0) { S.tap = loud > .05 ? .17 : Math.sin(Z.t * .9) > 0 ? .24 : .5; if (loud > .05 || Math.sin(Z.t * .9) > .2) sound.play('knock' + Math.floor(rnd() * 5), { v: .45 + loud * .7, rate: .5 + rnd() * .1, at: V(S.gx, 1, S.gz) }); } Z.near = damp(Z.near || 0, clamp(1 - (d - 1.4) / 4, 0, 1), 4, dt); if (d < 1.35 && P.gy < 1.2) return caught('It heard you');
      }
    },
    leave: lower,
    async warm() { for (const n of [3, 2, 1, 0]) { setPlace(n); tape.render(scene, cam); await new Promise(r => setTimeout(r, 6)); } },
  };
}
