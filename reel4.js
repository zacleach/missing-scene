// Scene 65. There is no glass. The room was built twice, backwards, and somebody in the other half copies you.
// Walk it into the furniture and the copy stops being exact. You can only pass where it is not standing.
import * as THREE from 'three';
import { V, clamp, damp, lerp, rand, smooth, wall, push, std, basic, card, makeKit, rnd, span, pick, tint, lathe, mergeGeometries } from './kit.js';
import { velvet, wallpaper, tiles } from './textures.js';
import { makePuppet } from './puppet.js';

export function reel4(K) {
  const { S: Z, P, cam, sound, tape, line } = K, scene = new THREE.Scene(), k = makeKit(scene), { M, box, cyl, ball, plane, mesh, group } = k;
  scene.background = new THREE.Color(0x030303); scene.fog = new THREE.FogExp2(0x0a0706, .02); K.grade(1, .016, -.006, 1.02, .012);
  const S = { over: false, bulbs: 12, dark: 0, left: 0, on: false, phase: 0, seenT: 0, moved: 0, told: 0, open: false, swing: 0 };
  const D = { x: -.9, z: -4.6, yaw: 0, ph: 0 }, cols = [], still = [];
  const MARK = [1.4, 4.6], DOOR = [-2.6, -6.6];
  const paper = std(wallpaper([2, 1], [.72, .42, .4, .9, .72, .5]), { roughness: .92 }), lino = std(tiles([2.5, 1.75], 8, [.62, .56, .46], [.2, .13, .12]), { roughness: .35, bumpScale: 2 }), red = std(velvet([1.2, 1], [.5, .06, .1]), { roughness: 1, bumpScale: 6, side: THREE.DoubleSide });

  /* ---------- one room, built twice ---------- */
  plane(10, 14, lino, 0, 0, 0, -Math.PI / 2, 0); plane(10, 14, M.plaster, 0, 3, 0, Math.PI / 2, 0);
  const room = s => { // s = 1 is yours, s = -1 is the other one
    const g = new THREE.Group(); scene.add(g); const at = (w, h, d, m, x, y, z, r) => box(w, h, d, m, x, y, z * s, g, r);
    plane(10, 3, paper, 0, 1.5, s * 7, 0, s > 0 ? Math.PI : 0, g); for (const q of [-1, 1]) plane(7, 3, paper, q * 5, 1.5, s * 3.5, 0, -q * Math.PI / 2, g);
    for (const y of [.1, 2.7]) { at(10, y < 1 ? .2 : .08, .05, M.dark, 0, y, 6.96, 0); for (const q of [-1, 1]) at(.05, y < 1 ? .2 : .08, 7, M.dark, q * 4.97, y, 3.5, 0); }
    // dressing tables down one side, a settee, a rail of coats
    for (const z of [1.7, 3.6]) { at(.7, .06, 1.5, M.oak, 4.6, .78, z); at(.6, .72, .06, M.dark, 4.6, .38, z - .68); at(.6, .72, .06, M.dark, 4.6, .38, z + .68); at(.05, .95, 1.1, M.dark, 4.93, 1.5, z); plane(1, .85, std({}, { color: 0x3a4844, roughness: .1, metalness: .6 }), 4.89, 1.5, s * z, 0, -Math.PI / 2, g); const sp = []; for (let i = 0; i < 5; i++) sp.push([4.6 + span(-.2, .2), .81, s * (z - .55 + i * .27), rnd() * 6, 0, pick([2, 5, 2, 9])]); k.junk(g, sp); cyl(.19, .19, .05, M.cloth, 3.9, .5, s * z, g); cyl(.03, .03, .5, M.metal, 3.9, .25, s * z, g); for (let i = 0; i < 4; i++) for (const q of [-.6, .6]) ball(.035, basic(0xffe9b8), 4.9, 1.15 + i * .23, s * z + q, g, 10); }
    at(1, .4, 2.2, M.cloth, -4.4, .28, 4.6, .1); at(.3, .85, 2.2, M.cloth, -4.8, .55, 4.6, .1); for (const q of [-1.1, 1.1]) at(1, .62, .24, M.cloth, -4.4, .36, 4.6 + q, .08);
    const cal = card(256, 380, (x, w, h) => { x.fillStyle = '#d9cfae'; x.fillRect(0, 0, w, h); x.fillStyle = '#7a1c18'; x.font = '700 38px "Stardos Stencil", serif'; x.textAlign = 'center'; x.fillText('CALLS', w / 2, 52); x.fillStyle = '#1b1611'; x.font = '700 22px "Courier Prime", monospace'; ['THE LEAD', '(walked off)', '', 'UNDERSTUDY', '8.20 ON SET', '8.20 ON SET', '8.20 ON SET', '8.20 ON SET'].forEach((l, i) => x.fillText(l, w / 2, 100 + i * 34)); x.strokeStyle = '#7a1c18'; x.lineWidth = 5; x.beginPath(); x.moveTo(50, 92); x.lineTo(206, 96); x.stroke(); });
    const c = plane(.62, .92, std({ map: cal }, { side: THREE.DoubleSide }), -4.95, 1.65, s * 2, 0, Math.PI / 2, g); if (s < 0) c.scale.x = -1;
    return g;
  };
  const gA = room(1), gB = room(-1);
  cols.push(wall(-9, -4.95, -9, 9), wall(4.95, 9, -9, 9), wall(-9, 9, 6.95, 9), wall(-9, 9, -9, -6.95)); for (const s of [1, -1]) { const b = (x0, x1, a, c, t) => cols.push(wall(x0, x1, Math.min(a * s, c * s), Math.max(a * s, c * s), t)); b(4.2, 5, .9, 4.4, false); b(3.7, 4.1, 1.5, 1.9, false); b(3.7, 4.1, 3.4, 3.8, false); b(-5, -3.9, 3.4, 5.8, false); }
  // the opening, dressed up as a mirror
  for (const q of [-1, 1]) { plane(1.4, 3, paper, q * 4.3, 1.5, .06, 0, 0); plane(1.4, 3, paper, q * 4.3, 1.5, -.06, 0, Math.PI); box(.16, 2.62, .26, M.brass, q * 3.62, 1.3, 0); cols.push(wall(q < 0 ? -5 : 3.55, q < 0 ? -3.55 : 5, -.1, .1)); } box(7.4, .16, .26, M.brass, 0, 2.62, 0); plane(7.3, .4, paper, 0, 2.85, .06); plane(7.3, .4, paper, 0, 2.85, -.06, 0, Math.PI); box(7.3, .05, .2, M.brass, 0, .02, 0);
  const ring = []; for (let i = 0; i < 12; i++) { const m = basic(0xffe7b0), t = i / 11, x = i < 3 ? -3.62 : i > 8 ? 3.62 : lerp(-2.9, 2.9, (i - 3) / 5), y = i < 3 ? .8 + i * .75 : i > 8 ? 2.3 - (i - 9) * .75 : 2.62; for (const z of [.17, -.17]) { const b = ball(.062, m, x, y, z, scene, 14); b.castShadow = false; } ring.push({ m, x, y }); }

  /* ---------- what is only in one of them ---------- */
  { const g = group(-2.3, 0, -3.15); box(1.8, .04, .04, M.metal, 0, 1.75, 0, g); for (const s of [-1, 1]) { cyl(.02, .02, 1.75, M.metal, s * .9, .88, 0, g); box(.06, .05, .6, M.metal, s * .9, .05, 0, g); } for (let i = 0; i < 9; i++) { const c = pick([[.3, .1, .1], [.14, .2, .26], [.4, .34, .22], [.2, .24, .16], [.12, .1, .12]]), b = lathe([[.03, 1.68], [.17, 1.5], [.16, 1], [.21, .5]], 16); b.scale(1, 1, .42); b.rotateY(1.4 + rnd() * .3); b.translate(-.76 + i * .19, 0, 0); mesh(tint(b, c), std({}, { vertexColors: true, roughness: 1, side: THREE.DoubleSide }), 0, 0, 0, g); } cols.push(wall(-3.25, -1.35, -3.45, -2.85)); } // the coat rail: theirs
  { const g = group(1.75, 0, -4.8, .1); box(1.1, .6, .7, M.oak, 0, .32, 0, g, .03); box(1.14, .16, .74, M.dark, 0, .68, 0, g, .05); for (const s of [-.4, .4]) box(.07, .74, .76, M.metal, s, .37, 0, g, 0); cols.push(wall(1.2, 2.3, -5.2, -4.4, false)); } // the trunk: theirs
  for (let i = 0; i < 4; i++) { const b = box(.44, 1.75, .04, red, .3 + i * .42, .9, 2.55 + (i % 2 ? .05 : -.05), scene, .01); b.rotation.y = (i % 2 ? 1 : -1) * .22; box(.46, .05, .06, M.dark, .3 + i * .42, 1.78, 2.55, scene, .01); } cols.push(wall(.08, 1.78, 2.42, 2.68)); // the folding screen: yours
  { box(1.5, 2.4, .1, M.plaster, DOOR[0], 1.2, 6.97, scene, 0); const t = k.text('EXIT', 1, .3, { fg: '#6a2a22', size: [512, 150] }); t.position.set(DOOR[0], 1.6, 6.9); t.rotation.y = Math.PI; scene.add(t); for (const y of [.3, 2.1]) for (const x of [-.4, .4]) box(.3, .12, .02, M.grey, DOOR[0] + x, y, 6.9); } // your door is painted on
  const leafG = group(DOOR[0] - .5, 0, -6.94); box(1, 2.2, .06, std({}, { color: 0x2c4a40, roughness: .5 }), .5, 1.1, 0, leafG); for (const y of [.6, 1.55]) box(.7, .75, .03, std({}, { color: 0x2c4a40, roughness: .5 }), .5, y, .04, leafG); ball(.035, M.brass, .9, 1.05, .08, leafG); for (const s of [-.58, .58]) box(.12, 2.34, .14, M.dark, DOOR[0] + s, 1.17, -6.94); box(1.3, .12, .14, M.dark, DOOR[0], 2.32, -6.94); plane(1, 2.2, basic(0), DOOR[0], 1.1, -6.985); const lm = basic(0xc2281c), lampB = ball(.07, lm, DOOR[0], 2.55, -6.86); still.push(leafG, lampB);
  const mk = std({}, { color: 0xd8372c, emissive: 0xd8372c, emissiveIntensity: .35, roughness: .6 }); { const g = group(MARK[0], .012, MARK[1], .2); box(.5, .006, .08, mk, 0, 0, 0, g, 0); box(.08, .006, .4, mk, 0, 0, .2, g, 0); }

  /* ---------- the double ---------- */
  const pup = makePuppet(); pup.mitten(K.wool); scene.add(pup.root); const glow = new THREE.PointLight(0xfff0d2, 3.2, 5, 1.7); scene.add(glow); const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: card(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,240,205,.6)'); g.addColorStop(1, 'rgba(255,240,205,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); spark.scale.setScalar(.3); scene.add(spark);
  const lamps = []; for (const s of [1, -1]) { const l = new THREE.PointLight(0xffc98a, 20, 11, 1.6); l.position.set(0, 2.35, s * 1.1); scene.add(l); lamps.push(l); const m = new THREE.PointLight(0xffd9a0, 6, 6, 1.7); m.position.set(4.3, 1.7, s * 2.6); scene.add(m); lamps.push(m); } scene.add(new THREE.HemisphereLight(0xffd2b0, 0x1c1210, .34));
  k.bake([scene], [...still, pup.root, spark, cam, K.torch, ...scene.children.filter(c => c.material && ring.some(r => r.m === c.material))]);

  const reset = () => { S.over = false; P.p.set(-.9, 1.62, 5); P.yaw = 0; P.pitch = -.03; D.x = -.9; D.z = -5; S.bulbs = 12; S.left = 0; S.on = false; };
  const caught = why => { pup.root.position.set(D.x, 0, D.z); K.bite(pup, why, reset); };
  const things = [
    { p: V(DOOR[0], 1.2, 6.9), r: 1.8, on: () => true, label: 'Open the door', do() { sound.play('knock1', { v: .8, at: V(DOOR[0], 1, 6.9), dull: 1400 }); line('It is painted on the wall.'); } },
    { p: V(DOOR[0] + .35, 1.1, -6.8), r: 1.9, on: () => true, label: () => S.on ? 'Open the door' : 'Try the door', do() { if (!S.on) { sound.play('locked', { v: 1, at: V(DOOR[0], 1, -6.8) }); line('The lamp over it is red.'); return; } S.open = true; P.still = true; sound.play('dooropen', { v: 1, bus: 'tape' }); K.hush(); } },
    { p: () => V(D.x, 1.3, D.z), r: 1.5, on: () => !S.over, label: 'Touch the glass', do() { caught('There is no glass'); } },
  ];
  return {
    scene, things, S, D, spawn: { x: -.9, z: 4.6, yaw: 0, pitch: -.03 }, cols: () => cols, torch: () => 4, label: () => `SC 65  ${S.over ? 'B SIDE' : 'A SIDE'}`, MARK, DOOR,
    goal: () => !S.over ? 'It copies your feet. It does not copy your furniture.' : S.on ? 'Do not move. Well, move a little.' : 'A lamp there, a mark here. There are only two of you.',
    enter() {},
    override(dt) { if (!S.open) return false; S.swing += dt; leafG.rotation.y = smooth(0, 1.2, S.swing) * 1.5; cam.position.lerp(V(DOOR[0], 1.62, lerp(-6, -7.6, smooth(.8, 2.2, S.swing))), 1 - Math.exp(-3 * dt)); cam.rotation.set(damp(cam.rotation.x, 0, 4, dt), damp(cam.rotation.y, 0, 4, dt), 0); pup.head.rotation.z = smooth(.3, .6, S.swing) * .5; if (S.swing > 1 && !S.w1) { S.w1 = 1; K.$('who').textContent = 'DIRECTOR'; K.$('what').textContent = 'Which one of you was that?'; K.$('say').classList.add('on'); } if (S.swing > 2.9) { K.$('say').classList.remove('on'); tape.u.fade.value = 0; S.open = false; K.next(); } return true; },
    update(dt) {
      const vx = P.v.x, vz = P.v.z, sp = Math.hypot(vx, vz), q = { x: D.x + vx * dt, z: D.z - vz * dt }; push(q, .25, cols); const m = Math.hypot(q.x - D.x, q.z - D.z); D.x = q.x; D.z = q.z; D.ph += m * 4.4; S.amt = damp(S.amt || 0, sp > .3 ? 1 : 0, 8, dt); S.moved += m;
      D.yaw = Math.PI - P.yaw; pup.root.position.set(D.x, 0, D.z); pup.root.rotation.y = D.yaw + Math.PI; pup.stride(D.ph, S.amt, { up: 1, lean: .06 }); pup.head.rotation.x = P.pitch * -.6; const to = V(D.x - cam.position.x, 0, D.z - cam.position.z), dist = to.length(), see = to.dot(K.fwd) / (dist || 1) > .5; if (!see) S.seenT += dt; pup.look(cam.position);
      if (S.moved > 14 && !S.w2) { S.w2 = 1; if (!S.over) K.dir('He was very good at copying. In the end we had to ask him to stop.'); } if (S.w2 && see && S.moved > 8) pup.head.rotation.z = damp(pup.head.rotation.z, .16, 1, dt); // it stops being careful
      const hnd = V(0, 0, 0); pup.arms[1].h.getWorldPosition(hnd); glow.position.copy(hnd).add(V(Math.sin(D.yaw + Math.PI) * .2, 0, Math.cos(D.yaw + Math.PI) * .2)); spark.position.copy(glow.position); glow.intensity = P.torchOn ? 3.2 : 0; spark.visible = P.torchOn; if (Math.floor(D.ph / 3.25) !== S.st) { S.st = Math.floor(D.ph / 3.25); if (sp > .3) sound.play('step' + (S.st % 5 + 5) % 5, { v: .5, rate: .8, at: V(D.x, .1, D.z) }); }
      const was = S.over; S.over = P.p.z < 0; if (S.over && !was) { K.done(); S.left = 0; if (!S.crossed) { S.crossed = 1; K.dir('Well. One of you is through.'); } }
      if (S.over || S.bulbs < 12) { S.left += dt; if (S.left > (S.bulbs === 12 ? 24 : 13)) { S.left = 0; S.bulbs--; sound.play('glass', { v: .6, rate: 1.3, at: V(ring[S.bulbs].x, ring[S.bulbs].y, 0) }); Z.tear = .3; if (S.bulbs <= 0) return caught('Nobody could see it'); } }
      ring.forEach((r, i) => r.m.color.setHex(i < S.bulbs ? 0xffe7b0 : 0x14100c)); const b = .25 + .75 * S.bulbs / 12, f = Math.random() < .02 ? .5 : 1; lamps.forEach((l, i) => { l.intensity = (i % 2 ? 6 : 20) * b * f; });
      const on = Math.hypot(D.x - MARK[0], D.z - MARK[1]) < .5; if (on !== S.on && S.over) { sound.play(on ? 'typebell' : 'switch', { v: .7, at: V(DOOR[0], 2.4, -6.8) }); } S.on = on && S.over; lm.color.setHex(S.on ? 0x59d06a : 0xc2281c); mk.emissiveIntensity = on ? 1.6 : .35 + Math.sin(Z.t * 3) * .15;
      Z.near = damp(Z.near || 0, clamp(1 - (dist - .8) / 2.4, 0, 1) * .8, 5, dt); if (dist < .68) return caught(S.over ? 'It was right behind you' : 'There is no glass');
      sound.loop('monitor', .12 + Z.near * .2, { at: V(0, 2.4, 0) }); sound.loop('furnace', .1, { dull: 500 }); sound.loop('cello', S.over ? .1 + (12 - S.bulbs) * .03 : Z.near * .2, { bus: 'tape', rate: .6 + (12 - S.bulbs) * .015 });
    },
  };
}
