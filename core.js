// The projector. Runs one scene (a "reel") at a time: you, your torch, your mittens, the tape look, sound, menus.
import * as THREE from 'three';
import { makeTape } from './fx.js';
import { makeAudio } from './audio.js';
import { V, clamp, damp, rand, hits, push, card, materials, makeKit, std } from './kit.js';
import { cloth } from './textures.js';
import { reel1 } from './reel1.js';
import { reel2 } from './reel2.js';
import { reel3 } from './reel3.js';
import { reel4 } from './reel4.js';
import { reel5 } from './reel5.js';
import { cutting } from './cutting.js';
import { model } from './model.js';
import { reel6 } from './reel6.js';
import { reel7 } from './reel7.js';
import { reel8 } from './reel8.js';

const $ = id => document.getElementById(id);
const store = { get(k, d) { try { const v = localStorage.getItem('sm.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem('sm.' + k, JSON.stringify(v)); } catch { /* fine without it */ } } };
export const REELS = [
  { make: reel1, no: 61, slug: 'INT. PELL & DAUGHTER. NIGHT.', name: 'The shop' },
  { make: reel2, no: 63, slug: 'EXT. HIGH STREET. SNOW.', name: 'The street' },
  { make: reel3, no: 64, slug: 'INT. THE REGAL. LATER.', name: 'The picture house' },
  { make: reel4, no: 65, slug: 'INT. DRESSING ROOM. SAME.', name: 'The mirror' },
  { make: reel5, no: 66, slug: 'INT. SCHOOL. STILL NIGHT.', name: 'The school' },
  { make: cutting, no: 67, slug: 'INT. PASSAGE. ORDER TO BE FOUND.', name: 'The cutting room' },
  { make: reel6, no: 68, slug: 'INT. STAIRS. NO FLOOR GIVEN.', name: 'The stairs' },
  { make: model, no: 69, slug: 'INT. BEDROOM. SMALL.', name: 'The model' },
  { make: reel7, no: 70, slug: 'INT. STAGE 2. NO WEATHER.', name: 'The stage' },
  { make: reel8, no: 61, slug: 'INT. PELL & DAUGHTER. TAKE 3.', name: 'The shop, again' },
];

export async function boot() {
  const canvas = $('screen'), renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NoToneMapping;
  const cam = new THREE.PerspectiveCamera(68, 1.6, .04, 90); cam.rotation.order = 'YXZ';
  const sound = makeAudio(), tape = makeTape(renderer), say = t => { $('status').textContent = t; }, tick = () => new Promise(r => setTimeout(r, 16));
  await Promise.all(['700 40px "Stardos Stencil"', '16px "Courier Prime"', '700 16px "Courier Prime"', '30px "VT323"'].map(f => document.fonts.load(f).catch(() => {})));

  /* ---------- what you carry ---------- */
  const torch = new THREE.SpotLight(0xfff0d2, 0, 16, .54, .55, 1.3); torch.castShadow = true; torch.shadow.mapSize.set(1024, 1024); torch.shadow.bias = -.0012; torch.shadow.normalBias = .015; torch.shadow.camera.near = .12;
  torch.map = card(256, 256, x => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, '#fff'); g.addColorStop(.32, '#fff'); g.addColorStop(.4, '#b9b3a4'); g.addColorStop(.62, '#8d8779'); g.addColorStop(.74, '#aaa28e'); g.addColorStop(.82, '#3a362e'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });
  const M = materials(), wool = std(cloth([3, 3], [.36, .27, .24]), { color: 0xc8574e, bumpScale: 5, roughness: .97 });
  const hand = new THREE.Group(), held = new THREE.Group(); hand.visible = false; cam.add(hand); hand.add(held);
  { const add = (geo, x, y, z, rx, ry, rz, s) => { const m = new THREE.Mesh(geo, wool); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(...s); m.receiveShadow = true; hand.add(m); };
    add(new THREE.SphereGeometry(.052, 24, 18), .006, -.026, .055, 0, 0, 0, [.95, .7, 1.45]); add(new THREE.CapsuleGeometry(.017, .05, 8, 14), -.036, .012, .012, 1.25, 0, .35, [1, 1, 1]); add(new THREE.CapsuleGeometry(.03, .045, 8, 16), .036, -.006, .012, 1.35, 0, -.25, [.75, 1, .9]); add(new THREE.CylinderGeometry(.044, .056, .16, 22, 5), .012, -.045, .17, 1.35, 0, 0, [1, 1, 1]); }
  const hk = makeKit(held), items = {};
  const item = (n, f) => { const g = items[n] = new THREE.Group(); g.visible = false; held.add(g); f(g); };
  item('remote', p => { hk.box(.058, .022, .17, M.black, 0, .013, 0, p, .006); for (let i = 0; i < 9; i++) hk.box(.011, .006, .01, M.pale, -.016 + (i % 3) * .016, .026, .02 + Math.floor(i / 3) * .018, p, .002); hk.box(.034, .008, .02, std({}, { color: 0xa3221c, roughness: .4 }), 0, .027, -.05, p, .004); });
  item('recorder', p => { hk.box(.12, .036, .17, M.black, 0, .02, -.03, p, .008); hk.box(.1, .004, .08, M.metal, 0, .04, -.055, p, .002); p.spools = [-1, 1].map(s => { const c = hk.cyl(.02, .02, .006, M.pale, s * .025, .044, -.055, p, 6); return c; }); for (let i = 0; i < 4; i++) hk.box(.018, .008, .016, i === 0 ? std({}, { color: 0xa3221c }) : M.pale, -.036 + i * .024, .041, .022, p, .002); const mic = hk.cyl(.016, .01, .05, M.metal, .035, .045, -.13, p); mic.rotation.x = -1.2; });
  hand.traverse(o => { o.castShadow = false; });

  const S = { mode: 'menu', t: 0, tear: 0, msgT: 0, kick: 0, slateT: 0, hold: 0, queue: [], sayT: 0, soon: [] };
  const P = { p: V(0, 1.62, 0), h: 1.62, yaw: 0, pitch: 0, v: V(0, 0, 0), bob: 0, lean: 0, stepD: 0, torchOn: true, still: false, speed: 1 };
  const keys = {}, fwd = V(0, 0, -1), tv3 = V(0, 0, 0);
  let sens = store.get('sens', 1), vol = store.get('vol', .8), reel = null, at = clamp(store.get('at', 0) | 0, 0, REELS.length - 1), best = store.get('best', 0) | 0; sound.volume(vol);

  const K = {
    renderer, tape, sound, cam, torch, hand, S, P, keys, fwd, $, store, facts: store.get('facts', {}),
    line(t, s = 4) { $('line').textContent = t; $('line').classList.toggle('on', !!t); S.msgT = s; },
    // the director talks out of the dark. Each line waits its turn
    dir(...L) { S.queue.push(...L); }, hush() { S.queue.length = 0; S.sayT = 0; $('say').classList.remove('on'); },
    done() {}, later(f, sec) { S.soon.push([sec, f]); },
    carry(n) { for (const k in items) items[k].visible = k === n; hand.visible = !!n; S.held = n; if (n) hand.position.y = -.5; }, items,
    grade(sat = 1, i = 0, q = 0, gam = 1, lift = .012) { tape.u.grade.value.set(sat, i, q, gam); tape.u.lift.value = lift; },
    slate(big, small, then, hold = 1.6) { K.hush(); S.mode = 'slate'; S.slateT = hold; S.after = then; tape.u.fade.value = 0; $('sb').textContent = big; $('sn').textContent = small; $('slate').classList.add('on'); $('prompt').textContent = ''; $('line').classList.remove('on'); sound.play('switch', { v: .9, bus: 'tape' }); },
    wool, // your mittens
    bite(pup, why, then) { // the last thing you see
      K.hush(); S.mode = 'bite'; S.bite = { pup, why, then, t: 0, yaw: P.yaw, x: cam.position.x, y: cam.position.y, z: cam.position.z }; $('prompt').textContent = ''; $('line').classList.remove('on'); sound.silence(false); for (const n of ['sting1', 'sting2', 'slam']) sound.play(n, { v: 1, bus: 'tape' }); pup.root.rotation.y = Math.atan2(P.p.x - pup.root.position.x, P.p.z - pup.root.position.z); pup.pose(5); },
    fact(k, v) { K.facts[k] = v; store.set('facts', K.facts); },
    next() { go(at + 1); },
    end(big, body) { S.mode = 'end'; tape.u.fade.value = 0; $('eb').textContent = big; $('et').textContent = body; $('end').classList.add('on'); document.body.classList.remove('playing'); document.exitPointerLock?.(); store.set('at', 0); store.set('done', true); for (const k in sound.loops) sound.loop(k, 0); },
    aim: () => S.aim,
  };

  /* ---------- changing scenes, on a countdown leader ---------- */
  const LX = $('leader').getContext('2d');
  const leader = (n, a, r) => { const c = $('leader'), w = c.width = 960, h = c.height = Math.round(960 * innerHeight / innerWidth), x = LX, m = h / 2; x.fillStyle = '#8d938a'; x.fillRect(0, 0, w, h); x.fillStyle = '#6a716a'; x.beginPath(); x.moveTo(w / 2, m); x.arc(w / 2, m, w, -Math.PI / 2, -Math.PI / 2 + a * 6.283); x.fill(); x.strokeStyle = '#1c211d'; x.lineWidth = 3; for (const q of [.31, .36]) { x.beginPath(); x.arc(w / 2, m, h * q, 0, 7); x.stroke(); } x.beginPath(); x.moveTo(0, m); x.lineTo(w, m); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.stroke(); x.fillStyle = '#141815'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${h * .42}px "Stardos Stencil", serif`; x.fillText(n, w / 2, m * 1.03); x.font = '26px "Courier Prime", monospace'; x.fillText(`${r.no}   ${r.slug}`, w / 2, h * .92); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(20,24,21,${Math.random() * .3})`; x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 14); } };
  const free = r => { if (!r) return; r.leave?.(); r.scene.remove(cam, torch, torch.target); const seen = new Set(); r.scene.traverse(o => { for (const m of [o.material].flat()) if (m && !seen.has(m)) { seen.add(m); for (const q of [m.map, m.bumpMap, m.alphaMap, m.emissiveMap, m.roughnessMap, m.normalMap]) q?.dispose(); } if (o.geometry && !cam.getObjectById(o.id)) o.geometry.dispose(); if (o.isLight && o.shadow?.map) { o.shadow.map.dispose(); o.shadow.map = null; } }); };
  const load = async i => {
    free(reel); const r = REELS[i]; reel = null; for (const k in sound.loops) sound.loop(k, 0); sound.silence(false); K.carry(null); K.grade(); Object.assign(P, { h: 1.62, still: false, speed: 1, torchOn: true, lean: 0 }); P.v.set(0, 0, 0); tape.u.flop.value = 0; tape.u.clean.value = 0; tape.u.white.value = 0; tape.u.near.value = 0; tape.u.fade.value = 1; S.near = 0; S.hold = 0; S.aim = null; cam.fov = baseFov(); cam.updateProjectionMatrix(); delete K.free; K.hush(); S.soon.length = 0;
    const q = r.make(K); q.scene.add(cam, torch, torch.target); if (q.spawn) place(q.spawn); reel = q; K.reel = q; cam.updateMatrixWorld(); await tick(); torch.intensity = 5; const hv = hand.visible; hand.visible = true; q.warm ? await q.warm() : tape.render(q.scene, cam); hand.visible = hv; await tick();
  };
  const place = s => { P.p.set(s.x, P.h, s.z); P.yaw = s.yaw || 0; P.pitch = s.pitch || 0; P.v.set(0, 0, 0); };
  const go = async i => {
    at = i; store.set('at', i); if (i > best) store.set('best', best = i); S.mode = 'leader'; $('prompt').textContent = ''; $('line').classList.remove('on'); $('ring').style.setProperty('--p', 0); $('leader').classList.add('on'); const r = REELS[i], beep = () => sound.play('tick', { v: 1, rate: .8, bus: 'tape' });
    if (!api.manual) for (const n of [3, 2]) { beep(); for (let k = 0; k < 20; k++) { leader(n, k / 20, r); await new Promise(f => setTimeout(f, 38)); } }
    leader('1', .4, r); beep(); await tick(); await load(i); $('leader').classList.remove('on'); S.mode = 'play'; S.tear = 1; sound.play('tear1', { v: .5, bus: 'tape' }); reel.enter?.();
  };

  /* ---------- one step ---------- */
  const z2 = n => String(n).padStart(2, '0');
  const update = dt => {
    S.t += dt; const u = tape.u; S.tear = Math.max(0, S.tear - dt * (S.tearRate || 3)); u.time.value = S.t % 1000; u.tear.value = S.tear * S.tear; u.near.value = S.near || 0; if (!u.clean.value) u.burn.value = 1;
    if (S.msgT > 0 && (S.msgT -= dt) <= 0) $('line').classList.remove('on');
    if (S.mode === 'leader' || S.mode === 'end' || !reel) return;
    const f = Math.floor(S.t * 24); tape.label(`LANTERN PICTURES   WORK PRINT   NOT FOR SHOW\n${reel.label ? reel.label() : 'SC ' + REELS[at].no}   ${z2(at + 1)}:${z2(12 + Math.floor(f / 1440) % 48)}:${z2(Math.floor(f / 24) % 60)}:${z2(f % 24)}`);
    reel.always?.(dt);
    if (S.mode === 'menu') { torch.intensity = 0; if (reel.menuCam) reel.menuCam(S.t); else { cam.position.copy(P.p); cam.rotation.set(P.pitch, P.yaw + Math.sin(S.t * .2) * .2, 0); } return; }
    if (S.mode === 'slate') { if ((S.slateT -= dt) <= 0) { $('slate').classList.remove('on'); tape.u.fade.value = 1; S.mode = 'play'; S.tear = 1; const a = S.after; S.after = null; a?.(); } return; }
    if (S.mode === 'bite') {
      const b = S.bite, e = clamp((b.t += dt) / .16, 0, 1), h = V(0, 0, 0), D = .62 - .32 * clamp((b.t - .2) / .75, 0, 1), y = b.pup.root.rotation.y; b.pup.head.getWorldPosition(h); const sh = .012 * (1 + b.t * 2); cam.position.set(b.x + (h.x + Math.sin(y) * D - b.x) * e + rand(-sh, sh), b.y + (h.y - .02 - b.y) * e + rand(-sh, sh), b.z + (h.z + Math.cos(y) * D - b.z) * e); cam.lookAt(h.x, h.y - .01, h.z); cam.rotation.z += Math.sin(b.t * 21) * .035; b.pup.jaw.rotation.x = clamp(b.t * 2.4, 0, .85); b.pup.look(cam.position); torch.position.copy(cam.position); torch.position.y += .12; torch.target.position.copy(h); torch.intensity = 1.5; S.near = 1; hand.visible = false;
      if (b.t > 1.05) { S.near = 0; hand.visible = !!S.held; K.slate('CUT', b.why, b.then); } return;
    }
    if (reel.override?.(dt)) { S.aim = null; if ($('prompt').textContent) $('prompt').textContent = ''; $('dot').hidden = true; return; } $('dot').hidden = !!reel.noDot;
    if (S.mode !== 'play') return;
    if (P.still) P.v.set(0, 0, 0); else if (reel.walk) reel.walk(dt);
    else {
      const run = keys.ShiftLeft || keys.ShiftRight, sp = (run ? 3.5 : 2.25) * P.speed, fl = tape.u.flop.value > .5 ? -1 : 1, mx = ((keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0)) * fl, mz = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0), n = Math.hypot(mx, mz) || 1, s = Math.sin(P.yaw), c = Math.cos(P.yaw);
      P.v.x = damp(P.v.x, (mx * c + mz * s) / n * sp, 11, dt); P.v.z = damp(P.v.z, (-mx * s + mz * c) / n * sp, 11, dt); const ox = P.p.x, oz = P.p.z; P.p.x += P.v.x * dt; P.p.z += P.v.z * dt; push(P.p, .25, reel.cols()); const m = Math.hypot(P.p.x - ox, P.p.z - oz); P.stepD += m; P.bob += m * 4.4; P.lean = damp(P.lean, -mx * .012, 6, dt);
      if (P.stepD > (run ? .92 : .74)) { P.stepD = 0; reel.step ? reel.step(run) : K.footstep(run); }
    }
    if (!reel.walk) { const gy = reel.ground ? reel.ground(P.p.x, P.p.z) : 0; P.gy = damp(P.gy || 0, gy, 12, dt); P.p.y = P.h + P.gy; }
    const br = Math.sin(S.t * 1.5) * .006; cam.position.set(P.p.x, P.p.y + Math.sin(P.bob * 2) * .016 + br, P.p.z); cam.rotation.set(P.pitch, P.yaw, P.lean + Math.sin(P.bob) * .0035); cam.updateMatrixWorld(); cam.getWorldDirection(fwd);
    torch.position.copy(cam.position).add(tv3.set(.17, -.17, -.1).applyQuaternion(cam.quaternion)); tv3.copy(cam.position).addScaledVector(fwd, 5); torch.target.position.lerp(tv3, 1 - Math.exp(-13 * dt)); torch.intensity = P.torchOn ? (reel.torch ? reel.torch() : 8) : 0;
    S.kick = Math.max(0, S.kick - dt * 3.2); if (S.held) { const k = Math.sin(S.kick * Math.PI); hand.position.set(.185 + Math.sin(P.bob) * .006 - k * .05, damp(hand.position.y, -.165 + Math.abs(Math.cos(P.bob)) * .006 + k * .05, 9, dt), -.36 - k * .03); hand.rotation.set(.5 + k * .25, .22, .05); }
    speak(dt); reel.update(dt); if (S.mode !== 'play') return; sound.ear(cam.position, fwd, tape.u.flop.value > .5);
    const t = aim(); S.aim = t; const lab = t ? (typeof t.label === 'function' ? t.label() : t.label) : '', ql = reel.second?.() || '', txt = [lab && 'E   ' + lab, ql && 'Q   ' + ql].filter(Boolean).join('\n'); if ($('prompt').textContent !== txt) $('prompt').textContent = txt; $('dot').classList.toggle('on', !!t);
    if (t?.held && keys.KeyE) t.held(dt); $('ring').style.setProperty('--p', clamp(S.hold, 0, 1));
  };
  const speak = dt => {
    for (let i = S.soon.length - 1; i >= 0; i--) if ((S.soon[i][0] -= dt) <= 0) S.soon.splice(i, 1)[0][1]();
    if (S.sayT > 0) { S.sayT -= dt; if (S.sayT < .3) $('say').classList.remove('on'); } const mute = reel.mute?.(); if (mute) $('say').classList.remove('on');
    if (S.sayT <= 0 && S.queue.length && !mute) { let l = S.queue.shift(), who = 'DIRECTOR'; if (Array.isArray(l)) [who, l] = l; $('who').textContent = who; $('what').textContent = l; $('say').classList.add('on'); S.sayT = 1.9 + l.length * .056; sound.play('button', { v: .35, bus: 'tape', rate: .8 }); }
    sound.loop('static', S.sayT > .3 && !mute ? .07 : 0, { bus: 'tape' });
  };
  K.speak = speak;
  const again = () => { const g = reel?.goal?.(); if (g && S.mode === 'play') { S.queue.length = 0; S.sayT = 0; K.dir(g); } };
  K.footstep = (run, k = 1) => { sound.play('step' + Math.floor(Math.random() * 5), { v: (run ? .6 : .38) * k, rate: rand(.88, 1.06), at: V(P.p.x, .2, P.p.z) }); if (Math.random() < .1) sound.play('crack' + (1 + Math.floor(Math.random() * 4)), { v: .16, rate: .8, at: V(P.p.x, .1, P.p.z) }); };
  const aim = () => { if (reel.pick) return reel.pick(); let b = null, bs = .87; for (const t of reel.things) { if (t.on && !t.on()) continue; tv3.copy(typeof t.p === 'function' ? t.p() : t.p).sub(cam.position); const d = tv3.length(); if (d > t.r) continue; const s = tv3.dot(fwd) / d + (1 - d / t.r) * .02; if (s > (t.wide ? bs - .1 : bs)) { bs = s; b = t; } } return b; };
  const use = () => { if (S.mode !== 'play') return; S.aim?.do?.(); };
  const act = () => { if (S.mode === 'play') reel.act?.(); };

  /* ---------- controls ---------- */
  let locked = false, drag = false;
  const lock = () => { try { const r = canvas.requestPointerLock(); r?.catch?.(() => {}); } catch { /* drag to look instead */ } };
  const start = async i => { $('play').disabled = true; await sound.start(); $('play').disabled = false; $('menu').classList.remove('on'); $('end').classList.remove('on'); document.body.classList.add('playing'); lock(); if (i === at && reel && !api.dirty) { S.mode = 'play'; S.tear = 1; store.set('at', at); reel.enter?.(); } else await go(i); api.dirty = true; };
  const pause = on => { if (on && S.mode === 'play') { S.mode = 'paused'; $('pause').classList.add('on'); sound.pause(true); for (const k in keys) keys[k] = false; } else if (!on && S.mode === 'paused') { S.mode = 'play'; $('pause').classList.remove('on'); sound.pause(false); lock(); } };
  K.unlock = () => { K.free = true; document.exitPointerLock?.(); }; K.lock = () => { K.free = false; lock(); };
  $('play').onclick = () => start(at); $('resume').onclick = () => pause(false); $('restart').onclick = () => { $('pause').classList.remove('on'); sound.pause(false); lock(); go(at); }; $('replay').onclick = () => start(0);
  $('list').replaceChildren(...REELS.map((r, i) => { const b = document.createElement('button'); b.className = 'quiet'; b.textContent = `${r.no}  ${r.name}`; b.onclick = () => start(i); return b; }));
  if (at > 0) $('play').textContent = `Carry on from ${REELS[at].no}`;
  $('sens').value = sens; $('vol').value = vol; $('sens').oninput = e => store.set('sens', sens = +e.target.value); $('vol').oninput = e => { store.set('vol', vol = +e.target.value); sound.volume(vol); };
  document.addEventListener('pointerlockchange', () => { const was = locked; locked = document.pointerLockElement === canvas; if (was && !locked && !K.free) pause(true); });
  document.addEventListener('mousemove', e => { if (S.mode !== 'play' || K.free || !(locked || drag)) return; const fl = tape.u.flop.value > .5 ? -1 : 1, dx = clamp(e.movementX, -180, 180) * .0021 * sens * fl, dy = clamp(e.movementY, -180, 180) * .0021 * sens; if (reel.look?.(dx, dy)) return; P.yaw -= dx; P.pitch = clamp(P.pitch - dy, -1.35, 1.35); });
  canvas.addEventListener('mousedown', e => { if (S.mode !== 'play' || K.free) return; if (!locked) { drag = true; return; } if (e.button === 0 || e.button === 2) act(); });
  addEventListener('mouseup', () => { drag = false; }); addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => { if (e.repeat) return; if (K.free && e.code !== 'KeyP') { reel.key?.(e); return; } if (e.code === 'Escape' || e.code === 'KeyP') { if (S.mode === 'paused') pause(false); else if (!locked || e.code === 'KeyP') { document.exitPointerLock?.(); pause(true); } return; } if (S.mode !== 'play') return; keys[e.code] = true; if (['ArrowUp', 'ArrowDown', 'Space', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); if (e.code === 'KeyE') use(); if (e.code === 'KeyQ' || e.code === 'Space') act(); if (e.code === 'KeyH') again(); if (e.code === 'KeyF') { P.torchOn = !P.torchOn; sound.play('switch', { v: .6, bus: 'tape' }); } reel.key?.(e); });
  addEventListener('keyup', e => { keys[e.code] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  const baseFov = () => innerWidth / innerHeight < 1.2 ? 80 : 68;
  let qual = 1, slow = 0, avg = 16; // if it cannot keep up, draw fewer dots. The tape hides it
  const size = () => { const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio, 1.5) * qual; tape.size(w * d, h * d); cam.aspect = w / h; cam.fov = baseFov(); cam.updateProjectionMatrix(); }; addEventListener('resize', size); size();

  let last = performance.now();
  const loop = now => { if (!api.manual) { const raw = now - last, dt = clamp(raw / 1000, 0, .05); last = now; if (S.mode === 'play' && raw < 250) { avg += (raw - avg) * .04; slow = avg > 23 ? slow + raw : 0; if (slow > 2500 && qual > .55) { qual *= .84; slow = 0; avg = 16; size(); } } if (S.mode !== 'paused' && S.mode !== 'leader' && S.mode !== 'end') { update(dt); if (reel) { reel.before?.(); tape.render(reel.scene, reel.cam || cam); } } } requestAnimationFrame(loop); };
  const api = { S, P, K, keys, update, use, act, aim, cam, manual: false, go, load, start, get reel() { return reel; }, render() { reel.before?.(true); tape.render(reel.scene, reel.cam || cam); }, info: renderer.info, sound, hits };
  say('Loading the sound'); await sound.load(k => { $('bar').style.width = Math.round(k * 100) + '%'; });
  say('Building the set'); await tick(); await load(at); S.mode = 'menu'; requestAnimationFrame(loop);
  window.sceneMissing = api; $('loading').hidden = true; $('ready').hidden = false; $('play').focus();
}
