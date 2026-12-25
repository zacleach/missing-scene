// Scene 61. Two takes of one shop. Take 1 you can hear it but not see it. Take 2 you can see it but not hear it.
import * as THREE from 'three';
import { buildRoom } from './room.js';
import { makePuppet } from './puppet.js';
import { V, clamp, lerp, damp, rand, hits, push, clear, materials } from './kit.js';

export function reel1(K) {
  const { S: Z, P, cam, sound, tape, keys, torch, hand, fwd, renderer, line } = K, tv3 = V(0, 0, 0);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x020303); scene.fog = new THREE.FogExp2(0x05080a, .035);
  const R = buildRoom(scene), pup = makePuppet(); scene.add(pup.root);
  const S = { take: 1, remote: false, key: false, open: false, reel: false, cutting: false, prog: 0, cool: 0, cuts: 0, nextCut: 0, seenIt: false, awake: false, asleepT: 0, caught: 0, won: 0, near: 0, unseen: 0, lost: 0 };
  const C = { x: 3.4, z: -3.72, yaw: Math.PI, pose: 0, stepD: 0, seen: false };
  let mode = 'play'; const walked = [];

  const active = (take = S.take) => R.cols.both.concat(take === 1 ? R.cols.one : R.cols.two).filter(c => !(c === R.doorCol && S.open));
  // the puppet finds its way on a grid. It is hung from rods, so wreckage does not stop it
  const G = .25, GX = -9.25, GZ = -4.5, GW = 60, GH = 37, wall = new Uint8Array(GW * GH), dist = new Float32Array(GW * GH);
  { const L = R.cols.both.concat(R.cols.two.filter(c => !c.ghost)); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) wall[j * GW + i] = hits(GX + i * G, GZ + j * G, .2, L) || (GX + i * G < -5.6 && GZ + j * G > -.1) ? 1 : 0; }
  const cell = (x, z) => { let i = clamp(Math.round((x - GX) / G), 0, GW - 1), j = clamp(Math.round((z - GZ) / G), 0, GH - 1); if (!wall[j * GW + i]) return j * GW + i; let b = -1, bd = 1e9; for (let r = 1; r < 6 && b < 0; r++) for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) { const m = i + a, n = j + c; if (m < 0 || n < 0 || m >= GW || n >= GH || wall[n * GW + m]) continue; const d = a * a + c * c; if (d < bd) { bd = d; b = n * GW + m; } } return b < 0 ? j * GW + i : b; };
  const flood = (x, z) => { dist.fill(1e9); const s = cell(x, z), q = [s]; dist[s] = 0; for (let h = 0; h < q.length; h++) { const k = q[h], i = k % GW, j = k / GW | 0; for (const [a, b, c] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]]) { const m = i + a, n = j + b; if (m < 0 || n < 0 || m >= GW || n >= GH) continue; const w = n * GW + m; if (wall[w] || (a && b && (wall[j * GW + m] || wall[n * GW + i]))) continue; if (dist[w] > dist[k] + c) { dist[w] = dist[k] + c; q.push(w); } } } };
  const pathLen = () => { const d = dist[cell(C.x, C.z)]; return d > 1e8 ? 99 : d * G; };
  const walk = len => { // move the puppet this far along its path
    let left = len, moved = 0;
    while (left > 0) { const k = cell(C.x, C.z), i = k % GW, j = k / GW | 0; let best = k; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const m = i + a, n = j + b; if (m < 0 || n < 0 || m >= GW || n >= GH) continue; const w = n * GW + m; if (!wall[w] && !(a && b && (wall[j * GW + m] || wall[n * GW + i])) && dist[w] < dist[best]) best = w; }
      let tx = GX + (best % GW) * G, tz = GZ + (best / GW | 0) * G; if (best === k) { tx = P.p.x; tz = P.p.z; if (dist[k] > 1.5) break; }
      const dx = tx - C.x, dz = tz - C.z, d = Math.hypot(dx, dz); if (d < .02) break; const s = Math.min(left, d); C.x += dx / d * s; C.z += dz / d * s; left -= s; moved += s; if (best === k) break; }
    return moved;
  };

  /* ---------- takes ---------- */
  const bright = { 1: { amb: .34, sky: 0xffd9a0, gnd: 0x30241a, lamps: 1, moon: .0, tv: 2.4, red: 0 }, 2: { amb: .54, sky: 0x86add0, gnd: 0x10161c, lamps: 0, moon: 62, tv: 1.5, red: 4 } };
  const dress = take => { // swap what the camera sees, without touching the game
    R.one.visible = take === 1; R.two.visible = take === 2; pup.root.visible = mode === 'dead' || take === 2 || S.cutting;
    const B = bright[take]; R.amb.intensity = B.amb; R.amb.color.set(B.sky); R.amb.groundColor.set(B.gnd); R.moon.intensity = B.moon; R.tvl.intensity = B.tv; R.red.intensity = B.red + (take === 1 && S.open ? 3 : 0);
    for (const L of R.lights) { L.l.intensity = L.on * B.lamps * L.k; L.bm.color.setScalar(take === 1 ? .25 + L.k : .04); if (take === 1) L.bm.color.multiply(tint); }
    R.bulbs.forEach((b, i) => R.bulbMesh.setColorAt(i, bc.copy(b.c).multiplyScalar(take === 1 ? b.k * .95 : .035))); R.bulbMesh.instanceColor.needsUpdate = true;
    R.flakes.material.opacity = take === 1 ? .12 : .75; scene.fog.density = take === 1 ? .022 : .05; scene.fog.color.set(take === 1 ? 0x0b0906 : 0x0a141c); take === 1 ? K.grade(.92, .012, -.014, 1.04, .012) : K.grade(.74, -.028, .006, .97, .018);
  };
  const tint = new THREE.Color(1, .86, .6), bc = new THREE.Color();
  const setTake = (n, hard = false) => {
    S.take = n; dress(n); R.moon.shadow.needsUpdate = true; sound.silence(n === 2 && !S.cutting); S.flips++;
    Z.tear = hard ? .55 : 1; Z.tearRate = S.cutting ? 4.5 : 3; sound.play('tear' + (1 + Math.floor(Math.random() * 3)), { v: hard ? .4 : .5, bus: 'tape' });
  };
  const flip = () => {
    if (!S.remote || S.cool > 0 || S.cutting ) return;
    Z.kick = 1; sound.play('button', { v: .8, bus: 'tape' }); S.cool = .55;
    const other = S.take === 1 ? 2 : 1;
    if (hits(P.p.x, P.p.z, .2, active(other))) { Z.tear = .35; line('Something is standing here in the other take. Move, then try again.'); return; }
    setTake(other);
    if (other === 2 && !S.seenIt) { S.seenIt = true; S.asleepT = 7; K.done(); K.dir('It is very professional. It holds still for anyone who looks at it.'); } else if (other === 1) S.asleepT = Math.min(S.asleepT, 1.5);
  };
  /* ---------- things to press E on ---------- */
  const things = [ // each one belongs to one take, or to both
    { p: R.remote.position.clone(), r: 1.9, on: () => !S.remote, label: 'Take the tape remote', do() { S.remote = true; R.remote.visible = false; K.carry('remote'); sound.play('button', { v: 1, bus: 'tape' }); line('Q or click changes the take', 7); } },
    { p: V(-1, 1.2, 4.42), r: 1.7, on: () => true, label: 'Open the front door', do() { sound.play('locked', { v: .9, at: V(-1, 1, 4.4) }); line('There is nothing out there. They never shot it.'); } },
    { p: V(-1.4, 1.1, -4.1), r: 1.8, take: 1, on: () => !S.key, label: 'Open the clock', do() { sound.play('locked', { v: .8, at: V(-1.4, 1, -4.1) }); line('Shut tight. Something small and brass is hanging inside.'); } },
    { p: V(-1.4, .62, -4.08), r: 2, take: 2, on: () => !S.key, label: 'Take the workshop key', do() { S.key = true; R.key.visible = false; sound.play('key', { v: .9, bus: 'tape' }); K.done(); S.chime = 1.2; S.asleepT = 0; } },
    { p: V(-5.5, 1.05, -1.85), r: 1.8, take: 1, on: () => !S.open, label: () => S.key ? 'Unlock the workshop' : 'Open the workshop', do() { if (!S.key) { sound.play('locked', { v: 1, at: V(-5.5, 1, -1.9) }); line('Locked.'); return; } S.open = true; S.swing = 0; sound.play('lock', { v: 1, at: V(-5.5, 1, -1.9) }); sound.play('dooropen', { v: .8, at: V(-5.5, 1, -2), delay: .45 }); dress(S.take); K.done(); } },
    { p: V(-5.45, 1.05, -2.17), r: 1.7, take: 2, on: () => true, label: 'Pull the boards', do() { line('Nailed up. In the other take this is just a door.'); } },
    { p: V(-8.95, 1.25, -2.2), r: 1.7, take: 1, on: () => !S.reel, label: 'Look for the sound reel', do() { line('The label says TAKE 2. The shelf is empty.'); } },
    { p: R.reel.position.clone(), r: 1.8, take: 2, on: () => !S.reel, label: 'Take the sound reel', do() { S.reel = true; R.reel.visible = false; sound.play('coil', { v: .8, bus: 'tape' }); K.done(); K.dir('Oh, you found it. That is the back door.'); S.asleepT = 0; } },
    { p: V(3.35, 1.12, 2.1), r: 1.9, on: () => !S.cutting, label: () => S.reel ? 'Play the missing sound' : 'Use the tape deck', do() { if (!S.reel) return line('One empty spool. It is waiting for a reel.'); if (S.take === 2) return line('No power to it in this take.'); startCut(); } },
    { p: V(3.4, 1.1, -4.4), r: 1.95, take: 2, hold: 5.2, on: () => true, label: () => S.cutting ? 'Hold to open the door' : 'Open the back door', do() { if (!S.cutting) line('It turns, but it has no sound, so it does not open.'); } },
  ];
  /* ---------- the end of the room: both takes cut together, and the cuts move it ---------- */
  const startCut = () => {
    S.cutting = true; S.cuts = 0; S.nextCut = 3.4; S.prog = 0; R.deckReel.visible = true; C.x = -4.3; C.z = 2; C.pose = 1; S.told = false; S.unseen = 0; sound.play('reel', { v: 1, at: V(3.35, 1.1, 2) }); sound.play('switch', { v: 1, at: V(3.35, 1.1, 2), delay: .7 }); sound.play('sting3', { v: .5, bus: 'tape', delay: 1.4 });
    K.done(); K.hush(); K.dir('Both of them at once. How ugly.'); dress(S.take); sound.silence(false); placePuppet();
  };
  const resetCut = () => { S.cutting = false; S.reel = true; R.deckReel.visible = false; };
  const cut = () => {
    if (S.prog > .05 && !S.told && S.take === 2) { S.told = true; }
    S.cuts++; S.nextCut = Math.max(1.35, 2.5 - S.cuts * .09); setTake(S.take === 1 ? 2 : 1, true); push(P.p, .25, active());
    flood(P.p.x, P.p.z); const d = pathLen(); if (d < 1.0) return die();
    walk(Math.min(d - .75, .55 * ease())); C.pose = 1 + Math.floor(Math.random() * (d < 4 ? 5 : 4)); faceIt(); placePuppet();
    sound.play('knock' + (S.cuts % 5), { v: 1, at: V(C.x, 1, C.z), dull: 2600 }); sound.play(S.cuts % 2 ? 'pluck' : 'pluck2', { v: .55, bus: 'tape', rate: 1 + S.cuts * .012 });
  };

  /* ---------- puppet ---------- */
  const faceIt = () => { C.yaw = Math.atan2(P.p.x - C.x, P.p.z - C.z); };
  const placePuppet = () => { pup.root.position.set(C.x, 0, C.z); pup.root.rotation.y = C.yaw; pup.pose(C.pose); R.moon.shadow.needsUpdate = true; };
  const box3 = [V(0, 1.75, 0), V(0, 1.1, 0), V(0, .4, 0)];
  const inView = () => { if (S.take === 1 && !S.cutting) return false; for (const b of box3) { tv3.set(C.x + b.x, b.y, C.z + b.z).project(cam); if (tv3.z < 1 && Math.abs(tv3.x) < 1.06 && Math.abs(tv3.y) < 1.15) { const L = active(); for (const o of [0, .18, -.18]) { const s = Math.cos(P.yaw) * o, c = -Math.sin(P.yaw) * o; if (clear(P.p.x, P.p.z, C.x + s, C.z + c, L)) return true; } return false; } } return false; };
  const ease = () => S.lost > 3 ? .5 : S.lost > 1 ? .72 : 1; // a little kinder after a few goes at the ending
  const speed = () => .5 + (S.key ? .14 : 0) + (S.open ? .1 : 0) + (S.reel ? .16 : 0);
  let floodT = 0;
  const think = dt => {
    if (S.asleepT > 0 && S.seenIt) { S.asleepT -= dt; if (S.asleepT <= 0) S.awake = true; } if (S.seenIt && S.asleepT <= 0) S.awake = true;
    floodT -= dt; if (floodT <= 0) { floodT = .2; flood(P.p.x, P.p.z); }
    const d = pathLen(), flat = Math.hypot(P.p.x - C.x, P.p.z - C.z); C.seen = inView(); S.unseen = C.seen ? 0 : S.unseen + dt;
    if (S.awake && !C.seen) {
      const hear = S.take === 1 && !S.cutting, sp = hear ? speed() : S.cutting ? .8 * ease() : 1.4, stop = hear ? 1.25 : .55;
      if (d > stop && S.unseen > .12) {
        const m = walk(Math.min(sp * dt, d - stop)); C.stepD += m; if (m > 0) faceIt();
        if (C.stepD > .62) { C.stepD = 0; C.pose = d < 3 ? 2 + Math.floor(Math.random() * 4) : 1 + Math.floor(Math.random() * 3);
          const at = V(C.x, .3, C.z), up = V(C.x, 2.4, C.z), thin = hear ? 1500 : 4200; sound.play('knock' + Math.floor(Math.random() * 5), { v: hear ? .75 : .9, rate: rand(.78, .95), at, dull: thin });
          if (Math.random() < .55) sound.play(Math.random() < .5 ? 'squeak' + (1 + Math.floor(Math.random() * 2)) : 'crack' + (1 + Math.floor(Math.random() * 4)), { v: .5, rate: rand(.6, .8), at: up, dull: thin * 1.6, delay: .09 }); if (Math.random() < .2) sound.play('spring' + (1 + Math.floor(Math.random() * 2)), { v: .3, rate: .7, at: up, dull: 2400, delay: .15 }); }
        placePuppet();
      } else if (hear && S.breath <= 0) { S.breath = rand(2.4, 4); sound.play('breath', { v: 1, rate: .62, at: V(C.x, 1.7, C.z), dull: 1900 }); }
      S.breath = (S.breath || 0) - dt;
      if (!hear && flat < .85 && S.unseen > .5) die();
    }
    if (S.take === 2 || S.cutting) pup.look(cam.position);
    const close = S.awake ? clamp(1 - (flat - 1) / 3.6, 0, 1) : 0; S.near = damp(S.near, S.take === 1 || S.cutting ? close : close * .35, 5, dt);
    // Take 1 lights go down wherever it is standing
    for (const b of R.bulbs) { const q = Math.hypot(b.o.x - C.x, b.o.z - C.z), k = S.awake ? clamp((q - .7) / 1.5, .03, 1) : 1; b.k = damp(b.k, k, 7, dt); }
    for (const L of R.lights) { const q = Math.hypot(L.x - C.x, L.z - C.z), k = S.awake && q < 2.1 ? .16 + .5 * Math.random() * (q / 2.1) : 1; L.k = damp(L.k, k, 12, dt); }
  };
  const die = () => {
    if (mode !== 'play') return; mode = 'dead'; S.caught = 0; K.$('prompt').textContent = ''; line('', 0); sound.silence(false);
    for (const k of ['sting1', 'sting2']) sound.play(k, { v: 1, bus: 'tape' }); sound.play('slam', { v: 1, bus: 'tape' }); C.pose = 5; faceIt(); placePuppet(); dress(S.take);
    const h = V(0, 0, 0); pup.head.getWorldPosition(h); S.deadFrom = [P.yaw, P.pitch];
  };
  const again = () => { // everything you have picked up, you keep
    mode = 'play'; S.near = 0; S.unseen = 0; S.awake = false; S.asleepT = 6; Z.tear = 1; const wasCut = S.cutting; if (wasCut) { resetCut(); S.lost = (S.lost || 0) + 1; } S.take = 1; C.pose = 0; C.yaw = Math.PI; C.x = 3.4; C.z = -3.72;
    if (wasCut) { P.p.set(3.2, 1.62, 3.1); P.yaw = 0; } else { P.p.set(-1, 1.62, 3.55); P.yaw = 0; if (S.reel || S.key) { C.x = 4.2; C.z = -2.6; } } P.pitch = 0; P.v.set(0, 0, 0); placePuppet(); dress(1); sound.silence(false); hand.visible = S.remote;
  };

  /* ---------- behind the back door ---------- */
  const crowd = []; let crowdLight;
  const makeCrowd = () => { const g = new THREE.Group(); g.visible = false; scene.add(g); for (const [x, z, p] of [[3.4, -7.6, 3], [2.4, -7.1, 1], [4.5, -7.3, 2], [1.5, -8.2, 4], [3, -8.8, 1], [4.1, -9, 4], [5.5, -8.4, 1]]) { const k = makePuppet({ simple: true }); k.root.position.set(x, 0, z); k.root.rotation.y = Math.atan2(3.4 - x, -4 - z); k.pose(p); g.add(k.root); crowd.push(k); } const f = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), R.M.floor); f.rotation.x = -Math.PI / 2; f.position.set(3, -.004, -9); f.receiveShadow = true; g.add(f); crowd.g = g; crowdLight = new THREE.PointLight(0x9fc6d8, 0, 9, 1.4); crowdLight.position.set(3.4, 2.8, -6.4); scene.add(crowdLight); };
  makeCrowd();
  const win = () => { mode = 'won'; S.won = 0; S.prog = 0; Z.hold = 0; K.$('prompt').textContent = ''; K.$('dot').classList.remove('on'); K.$('ring').style.setProperty('--p', 0); line('', 0); K.fact('path', walked); setTake(2, true); pup.root.visible = false; sound.silence(false); sound.play('dooropen', { v: 1, bus: 'tape' }); sound.play('creak', { v: 1, rate: .6, bus: 'tape', delay: .5 }); for (const k of ['cello', 'cello2', 'furnace', 'monitor', 'tv', 'fridge', 'wind']) sound.loop(k, 0); crowd.g.visible = true; R.exitVoid.visible = false; };

  /* ---------- television: it shows the take you are not in ---------- */
  const tvRT = new THREE.WebGLRenderTarget(256, 208), tvCam = new THREE.PerspectiveCamera(74, 1.23, .1, 30); tvCam.position.set(5.1, 2.75, 4.1); tvCam.lookAt(-1.6, .5, -1.7); R.scr.material.map = tvRT.texture; R.scr.material.color.set(0xd8f0e4);
  const drawTV = () => { const o = S.take === 1 ? 2 : 1, h = hand.visible, f = R.flakes.visible, was = S.cutting; hand.visible = false; dress(o); pup.root.visible = o === 2 || was; const ti = torch.intensity; torch.intensity = 0; R.amb.intensity *= 2.4; R.scr.visible = false; renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(tvRT); renderer.render(scene, tvCam); renderer.setRenderTarget(null); renderer.shadowMap.autoUpdate = true; R.scr.visible = true; torch.intensity = ti; hand.visible = h; R.flakes.visible = f; dress(S.take); };

  /* ---------- hooks for the projector ---------- */
  let tvN = 0, logT = 0;
  for (const t of things) { const on = t.on; t.on = () => (!t.take || t.take === S.take) && (!on || on()); if (t.hold) t.held = dt => { if (!S.cutting || mode !== 'play') return; S.prog += dt / t.hold / ease(); if (Math.random() < dt * 5) sound.play('crack' + (1 + Math.floor(Math.random() * 4)), { v: .5, bus: 'tape' }); if (S.prog >= 1) win(); }; }
  const always = dt => {
    S.cool -= dt;
    if (R.clock.pend) R.clock.pend.rotation.z = Math.sin(Z.t * Math.PI) * .13;
    const sec = Math.floor(Z.t); if (sec !== S.sec) { S.sec = sec; if (Z.mode !== 'menu') sound.play('tick', { v: .32, rate: sec % 2 ? 1.25 : 1.05, at: V(-1.4, 1.4, -4.2) }); }
    if (S.chime > 0 && S.take === 1 && (S.chime -= dt) <= 0) for (let i = 0; i < 3; i++) sound.play('chime', { v: .8, rate: .42, at: V(-1.4, 1.6, -4.2), delay: i * 1.5 });
    const a = R.flakes.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const q = R.sv[i], k = S.take === 2 ? 1 : .12; let y = a.getY(i) + q[1] * dt * k; if (y < 0) y = 3; a.setXYZ(i, a.getX(i) + (q[0] + Math.sin(Z.t + q[3]) * .06) * dt * k, y, a.getZ(i) + q[2] * dt * k < -4.4 ? 4.4 : a.getZ(i) + q[2] * dt * k); } a.needsUpdate = true;

  };
  const override = dt => {
    if (mode === 'dead') {
      S.caught += dt; const h = V(0, 0, 0); pup.head.getWorldPosition(h); const e = clamp(S.caught / .16, 0, 1), dx = h.x - P.p.x, dz = h.z - P.p.z, yaw = Math.atan2(-dx, -dz); let dy = yaw - S.deadFrom[0]; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      P.yaw = S.deadFrom[0] + dy * e; const D = lerp(.62, .3, clamp((S.caught - .2) / .75, 0, 1)); tv3.set(Math.sin(C.yaw), 0, Math.cos(C.yaw)); cam.position.set(lerp(P.p.x, h.x + tv3.x * D, e), lerp(P.p.y, h.y - .02, e), lerp(P.p.z, h.z + tv3.z * D, e)); const sh = .012 * (1 + S.caught * 2); cam.position.x += rand(-sh, sh); cam.position.y += rand(-sh, sh); cam.lookAt(h.x, h.y - .01, h.z); cam.rotation.z += Math.sin(S.caught * 21) * .035;
      pup.jaw.rotation.x = clamp(S.caught * 2.4, 0, .85); pup.look(cam.position); torch.position.copy(cam.position); torch.position.y += .12; torch.target.position.copy(h); torch.intensity = 1.5; Z.near = 1; hand.visible = false;
      if (S.caught > 1.05) { mode = 'slate'; K.slate('CUT', 'Going again', again); } return true;
    }
    if (mode === 'won') {
      S.won += dt; const w = S.won, k = clamp(w / 2.4, 0, 1), e = k * k * (3 - 2 * k); R.leaf.rotation.y = e * 1.75; cam.position.lerp(tv3.set(3.4, 1.62, lerp(-3.6, -4.9, clamp((w - 1) / 5, 0, 1))), 1 - Math.exp(-3 * dt)); let dy = 0 - P.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); P.yaw += dy * (1 - Math.exp(-4 * dt)); P.pitch = damp(P.pitch, .0, 4, dt); cam.rotation.set(P.pitch, P.yaw, 0);
      torch.position.copy(cam.position); torch.position.y -= .15; torch.target.position.set(3.4 + Math.sin(w * 1.1) * .5, 1.5, -8); torch.intensity = w > 3.4 ? 0 : 7; hand.visible = false; const lit = w > 4.3; crowdLight.intensity = lit ? clamp((w - 4.3) * 14, 0, 10) : 0; pup.mats.iris.emissiveIntensity = w > 3.4 ? clamp((w - 3.5) * 1.6, 0, 1.5) : 0;
      if (w > 3.4 && !S.w1) { S.w1 = 1; sound.play('switch', { v: 1, bus: 'tape' }); } if (lit && !S.w2) { S.w2 = 1; sound.play('sting3', { v: .9, bus: 'tape' }); sound.play('sting2', { v: .5, rate: .5, bus: 'tape' }); }
      crowd.forEach((c, i) => { c.look(cam.position); if (w > 5 + i * .16) { const t = clamp((w - 5 - i * .16) * 9, 0, 1); if (!c.turned) { c.turned = 1; sound.play('crack' + (1 + i % 4), { v: .8, rate: .7, bus: 'tape' }); } c.head.rotation.z = t * (i % 2 ? .6 : -.55); } });
      if (w > 7.4 && !S.w3) { S.w3 = 1; tape.u.fade.value = 0; sound.play('slam', { v: 1, bus: 'tape' }); K.next(); } return true;
    }
    return false;
  };
  const update = dt => {
    if ((logT -= dt) <= 0 && walked.length < 900) { logT = .2; walked.push([+P.p.x.toFixed(2), +P.p.z.toFixed(2), +P.yaw.toFixed(2)]); } // this gets used later
    if (S.open && S.swing < 1) { S.swing = Math.min(1, S.swing + dt * .9); const e = 1 - (1 - S.swing) ** 3; R.wdoor.rotation.y = -e * 1.62; }
    if (S.cutting) for (const s of R.spools) s.rotation.y -= dt * 2.6;

    if (true) think(dt); if (mode !== 'play') return; Z.near = S.near; Z.hold = S.cutting ? S.prog : 0;
    if (S.cutting && true && (S.nextCut -= dt) <= 0) cut(); if (mode !== 'play') return;
    // sound beds
    sound.loop('fridge', .34, { at: V(4.9, .8, .1) }); sound.loop('wind', S.take === 2 ? .5 : .16, { dull: 900 }); sound.loop('furnace', .3, { at: V(-8.8, 1, -4), dull: 700 }); sound.loop('tv', .3 + S.near * .3, { at: R.tvPos }); sound.loop('monitor', S.near * .22, { bus: 'tape' });
    sound.loop('cello', S.cutting ? .5 : S.near > .5 && S.take === 1 ? .16 : 0, { bus: 'tape', rate: S.cutting ? 1 + S.cuts * .012 : .75 }); sound.loop('cello2', S.cutting ? Math.min(.5, S.cuts * .06) : 0, { bus: 'tape', rate: 1 + S.cuts * .02 }); 
    if (Z.near > .55 && Math.random() < Z.near * .16) torch.intensity *= .25;
    dress(S.take); pup.mats.iris.emissiveIntensity = S.take === 2 && P.torchOn ? .35 : .15;
  };
  placePuppet(); dress(1);
  const goal = () => !S.remote ? 'By the television.' : !S.seenIt ? 'The red button, I should think.' : !S.key ? 'Somebody smashed that clock, in one of them.' : !S.open ? 'What does a small brass key open? Look on the left.' : !S.reel ? 'The shelf in the workshop. The label tells you which take.' : !S.cutting ? 'Well, play it. By the till.' : 'It is only a door when it is there.';
  return {
    goal, mute: () => S.take === 2 && !S.cutting, // nobody recorded sound for Take 2, so he cannot be heard in it
    scene, things, always, override, update, spawn: { x: -1, z: 3.55, yaw: 0, pitch: -.03 }, cols: () => active(), act: flip, torch: () => S.take === 1 ? 3.4 : 17, S, C, R, pup, setTake, active, pathLen, crowd, get mode() { return mode; },
    label: () => `SC 61  TK ${S.take}${S.take === 2 && !S.cutting ? '  MOS' : ''}`,
    enter() { line('W A S D to walk, mouse to look, E to use things', 9); K.later(() => K.dir('Mittens on. Good. And we are rolling.'), 5.0); },
    before(force) { if ((force || tvN++ % 5 === 0) && mode === 'play') drawTV(); },
    menuCam(t) { const q = t * .11; cam.position.set(1.2 + Math.sin(q) * 1.1, 1.5, 3.5); cam.lookAt(-.4 + Math.sin(q * .7) * 1.6, 1.2, -4); },
    async warm() { crowd.g.visible = true; for (const n of [2, 1]) { dress(n); pup.root.visible = true; tape.render(scene, cam); await new Promise(r => setTimeout(r, 8)); } crowd.g.visible = false; dress(1); drawTV(); },
    leave() { tvRT.dispose(); },
  };
}
