// Scene 70. Coverage. You are not behind the eyes any more: you are whatever the film cameras can see.
// Where no camera looks there is no floor, and there are hands. Turn one camera while another one watches you.
import * as THREE from 'three';
import { V, clamp, damp, lerp, rand, smooth, std, basic, card, makeKit, push, wall, rnd, span, tint, lathe, mergeGeometries } from './kit.js';
import { wallpaper, brick, tiles, velvet } from './textures.js';
import { makePuppet } from './puppet.js';
import { lay, sees, dirs, clearLine, W, D, NEAR, FAR, REACH } from './stage.js';

const START = [-4, 4.2], GOAL = [7, 0];
// whoever is playing the lead this time: hood up, mittens on
export function makeLead(K) {
  const put = (g, m, x, y, z, p) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = m.type !== 'MeshBasicMaterial'; p.add(o); return o; };
  const you = makePuppet(); you.mitten(K.wool); you.rods.visible = false; const hood = new THREE.Group(); you.head.add(hood); { const wl = std({ map: K.wool.map, bumpMap: K.wool.bumpMap }, { color: 0x46525e, roughness: 1, side: THREE.DoubleSide, bumpScale: 4 }), h = new THREE.SphereGeometry(.185, 32, 24), p = h.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), y = p.getY(i); if (z > .08) p.setXYZ(i, p.getX(i) * .8, y * .86 - .01, Math.max(.1 + (z - .08) * 1.05, .1)); } h.computeVertexNormals(); put(h, wl, 0, .02, -.01, hood).scale.set(.98, 1.2, 1.05); const v = put(new THREE.CircleGeometry(.128, 28), basic(0x000000), 0, .005, .212, hood, false); v.scale.y = 1.3; const rim = put(new THREE.TorusGeometry(.13, .026, 10, 32), wl, 0, .005, .205, hood); rim.scale.y = 1.3; }
  return { you, hood };
}

export function reel7(K) {
  const { S: Z, P, cam, sound, tape, line, keys } = K, scene = new THREE.Scene(), k = makeKit(scene), { M, box, cyl, ball, plane, mesh, group } = k;
  scene.background = new THREE.Color(0x010101); scene.fog = new THREE.FogExp2(0x020202, .035); K.grade(.8, -.012, .004, 1.02, .008);
  const L = lay(3136 * 104729 % 2147483647 + 3), S = { live: 0, x: START[0], z: START[1], yaw: Math.PI, ph: 0, amt: 0, basis: 0, edge: 0, end: 0, turning: 0, near: -1 };
  const eye = new THREE.PerspectiveCamera(42, 1.6, .05, 60); const still = [];
  const cols = [wall(-99, -W + .1, -99, 99), wall(W - .1, 99, -99, 99), wall(-99, 99, -99, -D + .1), wall(-99, 99, D - .1, 99), ...L.walls.map(w => ({ ...w })), ...L.cams.map(c => wall(c.x - .2, c.x + .2, c.z - .2, c.z + .2))];

  /* ---------- the stage ---------- */
  plane(17, 14, std(tiles([4, 3.3], 4, [.17, .16, .15], [.15, .145, .14], 60), { roughness: .42, bumpScale: 1 }), 0, 0, 0, -Math.PI / 2);
  const scen = [std(wallpaper([1.2, 1], [.66, .72, .5, .5, .2, .16]), { roughness: .92 }), std(brick([1.4, 1.2], [.5, .27, .2], 1), { roughness: .95, bumpScale: 3 }), std(velvet([1, 1], [.62, .07, .07]), { roughness: .95, bumpScale: 5 }), std(wallpaper([1.2, 1], [.72, .42, .4, .9, .72, .5]), { roughness: .92 }), std(tiles([1.2, 1], 9, [.3, .44, .38]), { roughness: .3 })], canvasM = std({}, { color: 0x6d6350, roughness: 1 });
  L.walls.forEach((w, i) => { // scenery on one side, timber and canvas on the other
    const x = (w.x0 + w.x1) / 2, z = (w.z0 + w.z1) / 2, len = Math.max(w.x1 - w.x0, w.z1 - w.z0), g = group(x, 0, z, w.v ? Math.PI / 2 : 0), H = 2.7; box(len, H, .04, canvasM, 0, H / 2, 0, g, 0); plane(len, H, scen[i % 5], 0, H / 2, .025, 0, 0, g); if (i % 5 !== 1) { box(len, .16, .03, M.dark, 0, .08, .035, g, 0); box(len, .06, .03, M.dark, 0, 1.05, .035, g, 0); }
    const n = Math.max(2, Math.round(len / 1.1)); for (let q = 0; q <= n; q++) box(.07, H, .05, M.pale, -len / 2 + .035 + q * (len - .07) / n, H / 2, -.045, g, 0); for (const y of [.05, 1.35, H - .05]) box(len, .07, .05, M.pale, 0, y, -.045, g, 0); for (const q of [-len / 3, len / 3]) { const b = box(.05, 1.9, .05, M.pale, q, .85, -.42, g, 0); b.rotation.x = .42; const s = box(.34, .16, .24, canvasM, q, .08, -.8, g, .05); }
    const t = k.text(`SC ${[61, 63, 64, 65, 66][i % 5]}`, .9, .24, { fg: '#1a1511', size: [400, 110], mat: {} }); t.material.emissiveIntensity = 0; t.position.set(0, 1.9, -.024); t.rotation.y = Math.PI; g.add(t);
  });
  for (let i = 0; i < 9; i++) { const x = span(-7, 7), z = span(-6, 6); if (!L.far(x, z, .4)) continue; const p = []; for (let j = 0; j < 7; j++) p.push(V(x + Math.sin(j * 1.1 + i) * .5 + j * .25, .015, z + Math.cos(j * .8 + i * 2) * .6)); scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 40, .014, 5), M.black)); }
  // overhead lamps
  for (const [x, z] of [[-5, 3], [-1, -3], [2.5, 3.5], [5.8, -1.5]]) { const g = group(x, 5.6, z); cyl(.22, .3, .5, M.black, 0, 0, 0, g); mesh(new THREE.CircleGeometry(.27, 24), basic(0xfff2cf), 0, -.26, 0, g, false).rotation.x = Math.PI / 2; cyl(.01, .01, 3, M.black, 0, 1.7, 0, g, 6); const l = new THREE.SpotLight(0xffe6bd, 95, 15, .74, .7, 1.7); l.position.set(x, 5.3, z); l.target.position.set(x, 0, z); if (x < 3 && x > -2) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.0006; l.shadow.normalBias = .03; } scene.add(l, l.target); }
  scene.add(new THREE.HemisphereLight(0x8ea2b4, 0x1a1612, .75));

  /* ---------- the cameras ---------- */
  const CAMS = L.cams.map((c, i) => {
    const g = group(c.x, 0, c.z); for (let q = 0; q < 3; q++) { const a = q * 2.094 + .5, l = cyl(.022, .03, 1.62, M.pale, Math.sin(a) * .22, .76, Math.cos(a) * .22, g, 8); l.rotation.set(-Math.cos(a) * .28, 0, Math.sin(a) * .28); } cyl(.1, .1, .08, M.metal, 0, 1.52, 0, g); const h = group(0, 1.56, 0, c.o * Math.PI / 4, g); box(.2, .28, .46, M.black, 0, .17, 0, h, .02); for (const s of [-1, 1]) { const m = cyl(.16, .16, .07, M.black, 0, .44, s * .15, h, 28); m.rotation.z = Math.PI / 2; } const ln = cyl(.065, .08, .2, M.metal, 0, .17, .32, h, 24); ln.rotation.x = Math.PI / 2; mesh(new THREE.CircleGeometry(.055, 24), std({}, { color: 0x101a2a, roughness: .05, metalness: .6 }), 0, .17, .425, h, false); box(.26, .16, .02, M.black, 0, .3, .43, h, .004); const pan = cyl(.012, .012, .5, M.metal, -.1, .02, -.36, h, 8); pan.rotation.x = 1.2; const lm = basic(0x240505); ball(.028, lm, .07, .34, -.2, h, 10); const n = k.text(String(i + 1), .16, .16, { fg: '#e9e2c8', size: [128, 128], font: '700 110px "Stardos Stencil", serif' }); n.position.set(.105, .17, 0); n.rotation.y = Math.PI / 2; h.add(n); still.push(g); return { ...c, a: c.o * Math.PI / 4, to: c.o * Math.PI / 4, g, h, lm };
  });
  const red = std({}, { color: 0xd8372c, emissive: 0xd8372c, emissiveIntensity: .5, roughness: .6 }); { const g = group(GOAL[0], .014, GOAL[1], -Math.PI / 2); box(.56, .006, .09, red, 0, 0, 0, g, 0); box(.09, .006, .42, red, 0, 0, .22, g, 0); } const mkL = new THREE.PointLight(0xff5a40, 1.6, 3, 1.6); mkL.position.set(GOAL[0], .6, GOAL[1]); scene.add(mkL);

  /* ---------- you ---------- */
  const { you, hood } = makeLead(K); scene.add(you.root);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: card(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.12, 'rgba(255,240,205,.8)'); g.addColorStop(.4, 'rgba(255,240,205,.14)'); g.addColorStop(1, 'rgba(255,240,205,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(glow); const pool = new THREE.PointLight(0xfff0d2, 2.4, 4, 1.6); scene.add(pool);
  // hands that wait outside the frame
  const hands = [-1, 1].map(s => { const g = new THREE.Group(), src = makePuppet({ simple: true }); src.arms.forEach((A, i) => { const e = A.e; e.removeFromParent(); e.position.set(.2 * i, .1 - i * .26, 0); e.rotation.set(0, 0, s * (Math.PI / 2 - .12 + i * .3)); e.traverse(o => { o.castShadow = false; if (o.isMesh) { o.frustumCulled = false; } }); g.add(e); }); g.visible = false; eye.add(g); return { g, s, k: 0 }; }); const hl = new THREE.PointLight(0xffe6c0, .5, 1.6, 1.5); eye.add(hl); scene.add(eye);
  k.bake([scene], [...still, you.root, glow, eye, cam, K.torch]);

  const seen = i => sees(CAMS[i], CAMS[i].o, S.x, S.z, L.walls), lens = i => { const c = CAMS[i], a = c.a; eye.position.set(c.x + Math.sin(a) * .45, 1.86, c.z + Math.cos(a) * .45); eye.rotation.set(0, 0, 0); eye.lookAt(eye.position.x + Math.sin(a) * 5, 1.2, eye.position.z + Math.cos(a) * 5); eye.fov = 2 * Math.atan(Math.tan(Math.PI / 6) / cam.aspect) * 180 / Math.PI; eye.aspect = cam.aspect; eye.updateProjectionMatrix(); eye.updateMatrixWorld(); };
  const cutTo = i => { S.live = i; Z.tear = .55; sound.play('tear' + (1 + i % 3), { v: .4, bus: 'tape' }); sound.play('switch', { v: .7, bus: 'tape' }); lens(i); S.hold = true; };
  const next = () => { if (S.end) return; for (let n = 1; n < CAMS.length; n++) { const i = (S.live + n) % CAMS.length; if (seen(i)) return cutTo(i); } Z.tear = .25; line('No other camera can see you', 2); };
  const reset = () => { S.x = START[0]; S.z = START[1]; S.yaw = Math.PI; L.cams.forEach((c, i) => { CAMS[i].o = c.o; CAMS[i].a = CAMS[i].to = c.o * Math.PI / 4; }); S.live = 0; S.edge = 0; lens(0); };
  const gone = () => { sound.play('sting1', { v: 1, bus: 'tape' }); sound.play('slam', { v: 1, bus: 'tape' }); sound.play('hush', { v: 1, bus: 'tape', rate: .5 }); K.slate('CUT', 'Out of frame', reset, 1.5); };
  const turn = { label: 'Hold to turn this camera', held(dt) { const c = CAMS[S.near]; if (!c || Math.abs(c.to - c.a) > .02 || c.i === S.live) return; c.o = (c.o + 1) % 8; c.to += Math.PI / 4; sound.play('crank', { v: .5, rate: .8, at: V(c.x, 1.5, c.z) }); } }, mark = { label: 'Stand on the mark', do() { S.end = .001; K.hush(); } };
  lens(0); P.p.set(0, 1.62, 0);
  return {
    scene, S, CAMS, L, noDot: true, cutTo, next, seen, GOAL, START, cam: eye, things: [], cols: () => [], torch: () => 0, act: next, look: () => true, mute: () => false, spawn: { x: 0, z: 0 },
    pick: () => S.end ? null : Math.hypot(S.x - GOAL[0], S.z - GOAL[1]) < .6 ? mark : S.near >= 0 && S.near !== S.live ? turn : null,
    label: () => S.end ? 'SC 70  CLOSE-UP' : `SC 70  CAMERA ${S.live + 1}`, goal: () => 'You are only where somebody is looking. Turn one round while another one holds you.',
    enter() { P.still = true; K.carry(null); line('Q to cut to another camera', 6); K.later(() => K.dir('Oh, there you are. We can see you from here.'), 3.5); },
    override(dt) {
      if (!S.end) return false; S.end += dt; const e = S.end, h = V(0, 0, 0); P.still = true; S.x = damp(S.x, GOAL[0], 5, dt); S.z = damp(S.z, GOAL[1], 5, dt); let dy = -Math.PI / 2 - S.yaw; S.yaw += Math.atan2(Math.sin(dy), Math.cos(dy)) * (1 - Math.exp(-4 * dt)); you.root.position.set(S.x, 0, S.z); you.root.rotation.y = S.yaw; you.stride(S.ph, 0, { lean: .06 }); K.$('prompt').textContent = ''; for (const q of hands) q.g.visible = false;
      if (e > 1.4) { if (!S.c1) { S.c1 = 1; Z.tear = .6; sound.play('tear2', { v: .5, bus: 'tape' }); glow.visible = false; pool.intensity = 0; } you.head.getWorldPosition(h); const d = lerp(1.35, .52, smooth(1.4, 9, e)); eye.position.set(h.x - d, h.y + .01, h.z + .02); eye.lookAt(h.x, h.y, h.z); eye.fov = 34; eye.updateProjectionMatrix(); hl.intensity = .9; }
      const say = (t, s, who = 'DIRECTOR') => { if (e > t && !S['s' + t]) { S['s' + t] = 1; K.dir([who, s]); } }; say(2.2, 'Hood down, please.'); if (e > 4.2) { const q = smooth(4.2, 5.4, e); hood.rotation.x = -q * 1.5; hood.position.set(0, -q * .06, -q * .15); if (!S.r) { S.r = 1; you.rods.visible = true; sound.play('hush', { v: .5, bus: 'tape', rate: .6 }); sound.play('sting3', { v: .55, rate: .6, bus: 'tape' }); } } if (e > 5) you.look(eye.position); say(6.2, 'There he is.'); say(8.6, 'He was so much better at it than the other one.'); say(12.2, 'Nobody would have known, if you had kept still.'); you.jaw.rotation.x = e > 10.8 ? Math.max(0, Math.sin(e * 3)) * .1 : 0; sound.loop('cello', smooth(4.5, 9, e) * .45, { bus: 'tape', rate: .7 }); speakFor(dt); if (e > 16.4 && !S.c2) { S.c2 = 1; K.fact('face', 1); tape.u.fade.value = 0; sound.play('slam', { v: 1, bus: 'tape' }); K.next(); } return true;
    },
    update(dt) {
      P.still = true; const c = CAMS[S.live]; for (const [i, q] of CAMS.entries()) { q.i = i; q.a = Math.abs(q.to - q.a) < .004 ? q.to : damp(q.a, q.to, 9, dt); q.h.rotation.y = q.a; q.lm.color.setHex(i === S.live ? 0xff2a1a : 0x240505); }
      const mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), mz = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0); if (!mx && !mz) S.hold = false; if (!S.hold) S.basis = c.a; const run = keys.ShiftLeft || keys.ShiftRight, n = Math.hypot(mx, mz), sp = n ? (run ? 2.5 : 1.55) : 0, fx = Math.sin(S.basis), fz = Math.cos(S.basis); let moved = 0;
      if (n) { const vx = (fx * mz - fz * mx) / n, vz = (fz * mz + fx * mx) / n, p = { x: S.x + vx * sp * dt, z: S.z + vz * sp * dt }; push(p, .24, cols); moved = Math.hypot(p.x - S.x, p.z - S.z); S.x = p.x; S.z = p.z; let d = Math.atan2(vx, vz) - S.yaw; S.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-9 * dt)); }
      S.ph += moved * 4.6; S.amt = damp(S.amt, moved > 0 ? 1 : 0, 9, dt); you.root.position.set(S.x, 0, S.z); you.root.rotation.y = S.yaw; you.stride(S.ph, S.amt, { up: 1, lean: .1 }); const st = Math.floor(S.ph / 3.14); if (st !== S.st) { S.st = st; if (moved) { sound.play('step' + st % 5, { v: .5, at: V(S.x, 0, S.z) }); sound.play('knock' + st % 5, { v: .22, rate: 1.05, at: V(S.x, 0, S.z) }); } }
      const hp = V(0, 0, 0); you.arms[1].h.getWorldPosition(hp); lens(S.live); const to = eye.position.clone().sub(hp).normalize(), facing = Math.max(0, to.x * Math.sin(S.yaw) + to.z * Math.cos(S.yaw)); glow.position.copy(hp).addScaledVector(to, .1); glow.scale.setScalar(.3 + facing * .75); glow.material.opacity = P.torchOn ? .35 + facing * .65 : 0; pool.position.set(hp.x + Math.sin(S.yaw) * .25, hp.y, hp.z + Math.cos(S.yaw) * .25); pool.intensity = P.torchOn ? 2.4 : 0;
      // how close to the edge of the picture you are
      const [dx, dz] = dirs(0), f = (S.x - c.x) * Math.sin(c.a) + (S.z - c.z) * Math.cos(c.a), s = (S.z - c.z) * Math.sin(c.a) - (S.x - c.x) * Math.cos(c.a), lim = Math.tan(Math.PI / 6) * f, m = Math.min(lim - Math.abs(s), (f - 1.2) * .8, (FAR + .4 - f) * .8), vis = clearLine(c.x, c.z, S.x, S.z, L.walls); const danger = clamp(1 - m / .95, 0, 1); S.edge = damp(S.edge, vis ? danger : 1, 9, dt); Z.near = S.edge * .8;
      for (const q of hands) { const on = S.edge > .06 && (s * q.s > 0 || Math.abs(s) < .3 * lim); q.k = damp(q.k, on ? S.edge : 0, 6, dt); q.g.visible = q.k > .03; const h = Math.tan(Math.PI / 6); q.g.position.set(q.s * (h * 1.02 + .58 - q.k * .36), -.02 + Math.sin(Z.t * 2.3 + q.s) * .02, -1); } hl.intensity = .5 * S.edge;
      if (!vis) S.lost = (S.lost || 0) + dt; else S.lost = 0; if (m < .02 || S.lost > .7) return gone();
      S.near = -1; let bd = REACH + .1; CAMS.forEach((q, i) => { const d = Math.hypot(q.x - S.x, q.z - S.z); if (d < bd) { bd = d; S.near = i; } }); red.emissiveIntensity = .5 + Math.sin(Z.t * 3) * .25;
      cam.position.copy(eye.position); K.fwd.set(Math.sin(c.a), 0, Math.cos(c.a)); sound.loop('projector', .1, { bus: 'tape', rate: 1.3 }); sound.loop('furnace', .2, { dull: 500 }); sound.loop('monitor', S.edge * .3, { bus: 'tape' }); sound.loop('cello2', S.edge * .3, { bus: 'tape', rate: .6 });
    },
    warm() { hands.forEach(h => { h.g.visible = true; }); tape.render(scene, eye); hands.forEach(h => { h.g.visible = false; }); }, leave() { P.still = false; },
  };
  function speakFor(dt) { K.speak(dt); }
}
