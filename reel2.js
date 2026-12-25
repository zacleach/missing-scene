// Scene 63. The line. Film grammar says never cross the line down the middle of a scene. Cross this one and the
// picture flops: left is right, the shopfronts read properly, the clock tells a different time. The crowd counts your crossings.
import * as THREE from 'three';
import { V, clamp, damp, rand, smooth, wall, std, basic, card, makeKit, rnd, span, pick, tint, mergeGeometries } from './kit.js';
import { brick } from './textures.js';
import { makePerson, snowfall } from './people.js';
import { makePuppet } from './puppet.js';

export function reel2(K) {
  const { S: Z, P, cam, sound, tape, line } = K, scene = new THREE.Scene(), k = makeKit(scene), { M, box, cyl, ball, plane, mesh, group, text } = k;
  scene.background = new THREE.Color(0x0c1826); scene.fog = new THREE.FogExp2(0x16283a, .036); K.grade(.86, -.018, .004, .98, .016);
  const S = { side: 1, cross: 0, h: 11, m: 55, crank: false, rang: 0, heard: false, in: false, seen: false, grab: 0, blink: 0 };
  const cols = [wall(-20, 20, -12, -5.9), wall(-20, 20, 5.9, 12), wall(-22, -15.4, -9, 9), wall(14.2, 22, -9, 9)];
  const still = [], snow = std({ map: M.snow.map, bumpMap: M.snow.bumpMap }, { color: 0xc9d9e6, roughness: 1 });

  /* ---------- ground ---------- */
  { const g = new THREE.PlaneGeometry(44, 26, 160, 90), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), kerb = smooth(4, 4.5, Math.abs(y)), rut = Math.exp(-((Math.abs(y) - 1.7) ** 2) / .06) * .06; p.setZ(i, kerb * .13 - rut + Math.sin(x * 1.3 + y) * .012 + Math.sin(x * 3.1 - y * 2) * .01 + smooth(5.2, 6.2, Math.abs(y)) * .22); } g.computeVertexNormals(); const o = mesh(g, snow, 0, 0, 0, scene, false); o.rotation.x = -Math.PI / 2; }
  for (let i = 0; i < 22; i++) { const t = box(1.35, .012, .07, std({}, { color: 0xb3261e, roughness: .5, emissive: 0x4a0c08 }), -15 + i * 1.42, .03, Math.sin(i * 1.7) * .02); t.rotation.y = Math.sin(i * 2.3) * .015; } // the line, in camera tape

  /* ---------- shopfronts ---------- */
  const bricks = [brick([2, 3], [.5, .27, .2], 1), brick([2, 3], [.42, .36, .3], 1), brick([2, 3], [.36, .22, .22], 1)].map(b => std(b, { roughness: .95, bumpScale: 3 }));
  const lit = (w, h, hue) => card(512, 320, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, hue[0]); g.addColorStop(1, hue[1]); x.fillStyle = g; x.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { const a = rnd() * W, b = span(20, 90); x.fillStyle = `rgba(20,12,8,${span(.35, .8)})`; if (rnd() < .5) x.fillRect(a, H - b, span(16, 50), b); else { x.beginPath(); x.arc(a, H - b, span(10, 24), 0, 7); x.fill(); x.fillRect(a - 3, H - b, 6, b); } } x.fillStyle = 'rgba(10,8,6,.85)'; x.fillRect(0, H * .5, W, 5); });
  const shop = (x, side, w, h, name, hue, o = {}) => { // side -1 is the north, whose signs are built backwards
    const g = group(x, 0, side * 6, side < 0 ? 0 : Math.PI), mb = pick(bricks), on = hue; box(w, h, 3, mb, 0, h / 2, -1.5, g, 0); box(w + .1, .26, .5, M.dark, 0, 2.95, .1, g); box(w + .1, .1, .6, snow, 0, 3.12, .12, g, .03);
    const sg = text(name, w * .86, .5, { bg: o.board || '#1d3a34', fg: '#e8dcae', mat: { emissive: 0x222018 } }); sg.position.set(0, 2.62, .28); if (side < 0) sg.scale.x = -1, sg.material.side = THREE.DoubleSide; g.add(sg); box(w * .9, .58, .1, M.dark, 0, 2.62, .2, g);
    const dw = 1, ww = (w - dw - .6), wx = -w / 2 + .25 + ww / 2; const wm = std({ map: lit(ww, 1.5, on || ['#0c141a', '#0a0f12']) }, { emissive: 0xffffff, roughness: .2 }); wm.emissiveMap = wm.map; wm.emissiveIntensity = on ? 1.05 : .1; const wp = plane(ww, 1.5, wm, wx, 1.45, .09, 0, 0, g); box(ww + .16, .12, .3, M.dark, wx, .62, .1, g); box(ww + .16, .06, .34, snow, wx, .71, .14, g, .02); for (const q of [-.5, 0, .5]) box(.06, 1.6, .1, M.dark, wx + q * ww, 1.45, .1, g, 0); box(ww, .62, .16, M.dark, wx, .31, .06, g);
    const dx = w / 2 - .25 - dw / 2; box(dw, 2.2, .1, M.oak, dx, 1.1, .06, g); box(.6, .9, .04, on ? wm : M.black, dx, 1.5, .11, g); ball(.035, M.brass, dx - .36, 1.05, .16, g);
    for (let f = 0; f < Math.floor((h - 3.4) / 1.9); f++) for (let i = 0; i < Math.round(w / 1.6); i++) { const X = -w / 2 + (i + .5) * w / Math.round(w / 1.6), Y = 4.3 + f * 1.9, l = rnd() < .22; box(.92, 1.3, .1, M.pale, X, Y, .03, g); plane(.74, 1.1, l ? std({}, { color: 0x2a1c08, emissive: 0xe0a850, emissiveIntensity: .8 }) : std({}, { color: 0x0a1118, roughness: .12 }), X, Y, .1, 0, 0, g); box(.05, 1.1, .03, M.pale, X, Y, .11, g, 0); box(1.05, .07, .2, snow, X, Y - .68, .1, g, .02); }
    const rf = box(w + .3, .35, 3.2, snow, 0, h + .12, -1.4, g, .12); rf.rotation.x = .03; if (rnd() < .7) box(.6, 1.1, .6, mb, span(-w / 3, w / 3), h + .7, -1.6, g, 0); return g;
  };
  const warm = ['#ffcf7a', '#a8541c'], green = ['#d9e8a8', '#5a7a2c'], red = ['#ff9a78', '#8a2016'];
  shop(-13.2, 1, 4.4, 7.4, 'BUTCHER', red); shop(-8.6, 1, 4.6, 6.6, 'GAS & LAMPS', null); shop(-3.9, 1, 4.6, 8.2, 'TOYS', warm, { board: '#5a1a16' }); shop(.9, 1, 4.8, 6.9, 'PELL & DAUGHTER', null, { board: '#26332c' }); shop(5.6, 1, 4.4, 7.7, 'TEA', green); shop(10.4, 1, 5, 6.7, 'SAVINGS BANK', null);
  shop(-13.4, -1, 4, 6.8, 'WOOL', null); shop(-2.9, -1, 4.2, 7.2, 'RECORDS', red, { board: '#3a1a34' }); shop(1.6, -1, 4.6, 8, 'CHEMIST', green, { board: '#16423a' }); shop(6.4, -1, 4.8, 6.9, 'FISH', null); shop(11.2, -1, 4.6, 7.6, 'HATS', warm, { board: '#1c2744' });
  // the picture house
  const reg = group(-8.4, 0, -6, 0); box(5.8, 9, 3, bricks[2], 0, 4.5, -1.5, reg, 0); box(5.4, .34, 1.7, M.dark, 0, 3.15, .8, reg); box(5.4, .1, 1.74, snow, 0, 3.36, .8, reg, .03);
  { const t = text('THE REGAL', 4.8, 1.05, { fg: '#ffe3a6', size: [1024, 224], font: '700 170px "Stardos Stencil", serif', mat: { emissive: 0xffb84a, emissiveIntensity: .0 } }); t.material = basic(0xffffff, { map: t.material.map, transparent: true, side: THREE.DoubleSide }); t.scale.x = -1; t.position.set(0, 4.3, .06); reg.add(t); S.neon = t.material; }
  { const t = text('TONIGHT: THE UNDERSTUDY\nDOORS AT 8.20', 5.2, .56, { bg: '#e9e2c8', fg: '#17120c', size: [1024, 110], font: '700 50px "Courier Prime", monospace' }); t.material = basic(0xe8e2cf, { map: t.material.map, side: THREE.DoubleSide }); t.scale.x = -1; t.position.set(0, 3.15, 1.67); reg.add(t); }
  box(2.3, 2.5, .1, M.dark, 0, 1.25, .04, reg); const doors = [-1, 1].map(s => { const g = group(s * 1.06, 0, .1, 0, reg); box(1.02, 2.3, .06, M.cloth, -s * .53, 1.16, 0, g); box(.4, .9, .07, M.black, -s * .53, 1.5, .005, g); cyl(.015, .015, .5, M.brass, -s * .92, 1.1, .06, g); still.push(g); return g; }); plane(2.1, 2.3, basic(0x000000), 0, 1.15, .07, 0, 0, reg);
  for (const s of [-1, 1]) { const q = card(256, 360, (x, w, h) => { x.fillStyle = '#d6c9a0'; x.fillRect(0, 0, w, h); x.fillStyle = '#7a1c18'; x.fillRect(12, 12, w - 24, h * .66); x.fillStyle = '#e8dfc4'; x.beginPath(); x.ellipse(w / 2, 128, 46, 66, 0, 0, 7); x.fill(); x.fillStyle = '#140d0a'; x.beginPath(); x.arc(w / 2 - 18, 118, 9, 0, 7); x.arc(w / 2 + 18, 118, 15, 0, 7); x.fill(); x.fillRect(w / 2 - 20, 160, 40, 9); x.strokeStyle = '#140d0a'; for (const a of [-60, -20, 24, 58]) { x.beginPath(); x.moveTo(w / 2 + a, 12); x.lineTo(w / 2 + a * .5, 90); x.stroke(); } x.font = '700 34px "Stardos Stencil", serif'; x.textAlign = 'center'; x.fillText('UNDERSTUDY', w / 2, 306, 220); }); box(1.1, 1.5, .08, M.brass, s * 1.95, 1.55, .04, reg); const o = plane(.96, 1.35, std({ map: q }, { side: THREE.DoubleSide }), s * 1.95, 1.55, .09, 0, 0, reg); o.scale.x = -1; }

  /* ---------- clock tower at the far end ---------- */
  box(4.4, 12, 4.4, bricks[1], 17, 6, 0, scene, 0); box(4.9, .4, 4.9, M.pale, 17, 8.2, 0); { const r = mesh(new THREE.ConeGeometry(3.5, 4, 4), snow, 17, 14, 0); r.rotation.y = Math.PI / 4; } box(12, 7, 3, bricks[0], 17, 3.5, -8, scene, 0); box(12, 7, 3, bricks[0], 17, 3.5, 8, scene, 0);
  const dial = group(14.76, 6.1, 0, -Math.PI / 2), dt0 = card(512, 512, (x, w) => { x.fillStyle = '#f0e6c4'; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill(); x.fillStyle = '#1a1510'; for (let i = 0; i < 60; i++) { x.save(); x.translate(256, 256); x.rotate(i * Math.PI / 30); const b = i % 5 === 0; x.fillRect(b ? -8 : -3, -240, b ? 16 : 6, b ? 52 : 20); x.restore(); } });
  mesh(new THREE.CircleGeometry(1.75, 60), basic(0xf3e4b8, { map: dt0, fog: false }), 0, 0, 0, dial, false); mesh(new THREE.TorusGeometry(1.78, .1, 10, 60), M.brass, 0, 0, 0, dial);
  const hh = group(0, 0, .05, 0, dial), mh = group(0, 0, .08, 0, dial), hm = basic(0x14100c, { fog: false }); mesh(new THREE.BoxGeometry(.17, 1.02, .02), hm, 0, .42, 0, hh, false); mesh(new THREE.BoxGeometry(.1, 1.52, .02), hm, 0, .66, 0, mh, false); mesh(new THREE.CircleGeometry(.14, 20), hm, 0, 0, .02, mh, false); still.push(hh, mh);
  // winding gear on a post, on the south side only
  const wx = 11.6, wz = 3.1; box(.5, 1.05, .4, M.metal, wx, .6, wz); box(.6, .08, .5, M.dark, wx, 1.14, wz); cyl(.05, .05, .6, M.metal, wx, .2, wz); const handles = [-1, 1].map(s => { const g = group(wx + s * .33, .85, wz, 0); cyl(.022, .022, .26, M.brass, s * .06, .1, 0, g); still.push(g); return g; }); cols.push(wall(wx - .3, wx + .3, wz - .25, wz + .25, false));
  const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(wx, 1.1, wz), V(13, 2.6, 2.4), V(14.7, 4.6, .8)]), 20, .014, 5), M.black); scene.add(cable);

  /* ---------- street things ---------- */
  const lampL = []; const post = (x, z) => { cyl(.05, .09, 3.6, M.black, x, 1.8, z); cyl(.16, .1, .34, basic(0xffe2a0), x, 3.72, z); const c = mesh(new THREE.ConeGeometry(.24, .2, 12), snow, x, 4, z); const l = new THREE.PointLight(0xffc879, 14, 10, 1.7); l.position.set(x, 3.5, z); scene.add(l); lampL.push(l); cols.push(wall(x - .1, x + .1, z - .1, z + .1, false)); };
  post(-11, 4.7); post(-1.6, 4.7); post(8.2, 4.7); post(-5, -4.7); post(4.6, -4.7);
  const box2 = (x, z) => { const g = group(x, 0, z, 0), rd = std({}, { color: 0x9a1c14, roughness: .4 }); cyl(.25, .27, 1.25, rd, 0, .72, 0, g, 32); cyl(.29, .29, .08, rd, 0, 1.38, 0, g, 32); mesh(new THREE.SphereGeometry(.28, 28, 10, 0, 6.3, 0, 1.57), snow, 0, 1.41, 0, g).scale.y = .5; box(.3, .045, .06, M.black, 0, 1.16, .25, g); cols.push(wall(x - .28, x + .28, z - .28, z + .28, false)); return g; };
  const pbW = box2(-1.3, -4.75), pbE = box2(6.6, -4.75); // left and right of the chemist's door
  const ph = group(3.3, 0, 4.9, Math.PI); { const rd = std({}, { color: 0x9a1c14, roughness: .45 }); for (const x of [-.45, .45]) for (const z of [-.45, .45]) box(.1, 2.4, .1, rd, x, 1.2, z, ph); box(1.06, .3, 1.06, rd, 0, 2.45, 0, ph); box(1.1, .1, 1.1, snow, 0, 2.64, 0, ph, .04); box(.9, 2.2, .03, M.glass, 0, 1.2, -.45, ph, 0); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) box(.03, .04, .9, rd, s * .45, .5 + i * .5, 0, ph, 0); box(.34, .5, .14, M.black, 0, 1.35, -.36, ph); const t = text('TELEPHONE', .8, .16, { bg: '#efe6c8', fg: '#17120c', size: [512, 100], font: '700 70px "Courier Prime", monospace' }); t.position.set(0, 2.45, .54); ph.add(t); } const hs = group(0, 1.45, -.27, 0, ph); { const q = k.mesh(new THREE.CapsuleGeometry(.025, .2, 6, 12), M.black, 0, 0, 0, hs); q.rotation.z = 1.57; for (const s of [-1, 1]) cyl(.035, .04, .05, M.black, s * .11, 0, .03, hs).rotation.x = 1.57; } still.push(hs); const phL = new THREE.PointLight(0xfff0c8, 3, 4, 1.8); phL.position.set(3.3, 2.2, 4.9); scene.add(phL);
  cols.push(wall(2.8, 3.8, 5.3, 5.5, false));
  { const g = group(-10.5, 0, 3.1, .06); box(1.6, .5, 3.6, std({}, { color: 0x27404a, roughness: .4 }), 0, .55, 0, g, .2); box(1.4, .5, 1.9, snow, 0, 1.0, -.1, g, .2); box(1.5, .16, 1.2, snow, 0, .86, 1.3, g, .07); for (const s of [-1, 1]) for (const z of [-1.1, 1.1]) cyl(.3, .3, .2, M.black, s * .75, .3, z, g).rotation.z = 1.57; g.rotation.y = 1.57; cols.push(wall(-12.4, -8.6, 2.2, 4, false)); }
  { const L = []; for (let t = 0; t < 7; t++) { const X = -14.2 + (t % 4) * 1.1, Zz = -3.6 + Math.floor(t / 4) * -1 + (t % 2) * .3; if (Zz < -5) continue; for (let i = 0; i < 260; i++) { const q = Math.sqrt(rnd()), a = rnd() * 6.283, c = new THREE.ConeGeometry(.02, .24, 4); c.rotateX(1.9); c.translate(0, 0, q * .55 * span(.6, 1)); c.rotateY(a); c.translate(X, .3 + (1 - q) * 1.5, Zz); L.push(tint(c, rnd() < .35 ? [.7, .78, .84] : [.07, .17 + rnd() * .06, .11])); } } mesh(mergeGeometries(L), M.junk); cols.push(wall(-14.8, -10.4, -5, -3.1, false)); }
  { const w = []; for (let j = 0; j < 4; j++) { const X = -9 + j * 6.4, pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(V(X, 5.4 - Math.sin(t * Math.PI) * 1.1, -6 + t * 12)); if (i % 2) ball(.05, basic(pick([0xff5a3c, 0xffd27a, 0x7fd8a0, 0x79b4ff])), X, pts[i].y - .07, pts[i].z, scene, 8); } scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .008, 4), M.black)); } }

  /* ---------- the crowd, with their backs to you ---------- */
  const crowd = [[-6.4, 2.3, 1], [-4.2, -2.2, 2], [-.4, 3.3, 1], [1.4, -2.9, 0], [4.8, 1.7, 2], [7.8, -2.5, 1], [9.6, 1.2, 0], [-8.6, -1.9, 1], [.8, 1.5, 2], [6.2, 3.4, 0], [-2.4, .9, 1]].map(([x, z, h], i) => { const p = makePerson({ coat: pick([[.2, .2, .27], [.3, .2, .16], [.16, .24, .22], [.34, .3, .24], [.28, .13, .14]]), scarf: pick([[.5, .15, .13], [.3, .36, .22], [.6, .5, .3], [.2, .28, .42]]), hat: h, tall: span(.94, 1.1) }); p.root.position.set(x, .02, z); scene.add(p.root); return { p, x, z, x0: x, z0: z, yaw: span(-.3, .3), away: rnd() * .5, breath: rnd() * 3, i }; });
  const usher = makePerson({ coat: [.46, .1, .09], hat: 3, scarf: null }); usher.root.position.set(-6.75, .15, -5.25); scene.add(usher.root); cols.push(wall(-7, -6.5, -5.5, -5, false));
  // breath: everybody has some except you
  const puffs = []; { const t = card(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(230,240,250,.7)'); g.addColorStop(1, 'rgba(230,240,250,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }); for (let i = 0; i < 24; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false })); s.life = 9; scene.add(s); puffs.push(s); } }
  const puff = (x, y, z, yaw) => { const s = puffs.find(p => p.life > 1.6); if (s) { s.life = 0; s.position.set(x + Math.sin(yaw) * .16, y, z + Math.cos(yaw) * .16); s.dx = Math.sin(yaw) * .22; s.dz = Math.cos(yaw) * .22; } };

  scene.add(new THREE.HemisphereLight(0x7fa2c8, 0x26323e, .75)); const moon = new THREE.DirectionalLight(0xa8c8ea, 1.5); moon.position.set(-9, 17, 11); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -20, right: 20, top: 16, bottom: -16, near: 1, far: 50 }); moon.shadow.bias = -.0008; moon.shadow.normalBias = .04; scene.add(moon);
  const regL = new THREE.PointLight(0xffb45a, 26, 11, 1.6); regL.position.set(-8.4, 2.9, -4.2); scene.add(regL);
  k.bake([scene], [...still, ...crowd.map(c => c.p.root), usher.root, cam, K.torch]); moon.shadow.autoUpdate = false; moon.shadow.needsUpdate = true;
  const snowing = snowfall(scene, { x: 17, z: 9, y: 8, n: 2600, size: .04 });

  /* ---------- the clock ---------- */
  const show = () => { const a = (S.h % 12 + S.m / 60) * Math.PI / 6, b = S.m * Math.PI / 30; S.ha = a; S.ma = b; }; show(); hh.rotation.z = -S.ha; mh.rotation.z = -S.ma;
  const seenTime = () => { const t = (720 - ((S.h % 12) * 60 + S.m)) % 720; return [Math.floor(t / 60) || 12, t % 60]; }; // what it says from the far side of the line
  const N = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], Q = { 0: "o'clock", 5: 'five past', 10: 'ten past', 15: 'quarter past', 20: 'twenty past', 25: 'twenty-five past', 30: 'half past', 35: 'twenty-five to', 40: 'twenty to', 45: 'quarter to', 50: 'ten to', 55: 'five to' };
  const words = ([h, m]) => m === 0 ? `${N[h]} o'clock` : m > 30 ? `${Q[m]} ${N[h % 12 + 1]}` : `${Q[m]} ${N[h]}`;
  const turn = (d, i) => { let t = ((S.h % 12) * 60 + S.m + d + 720) % 720; S.h = Math.floor(t / 60); S.m = t % 60; show(); handles[i].rotation.x += .7; sound.play('crank', { v: .6, rate: i ? 1.3 : 1, at: V(wx, 1, wz) }); sound.play('gong', { v: .25, rate: .5, at: V(14, 6, 0), delay: .25 }); };

  const grab = () => { S.grab = .001; P.still = true; sound.play('slam', { v: 1, bus: 'tape' }); sound.play('sting1', { v: .9, bus: 'tape' }); };
  const arm = new THREE.Group(); { const e = makePuppet({ simple: true }).arms[0].e; e.removeFromParent(); e.position.set(0, 0, -.3); e.rotation.set(-1.5, 0, 0); arm.add(e); arm.position.set(6.6, 1.17, -4.6); arm.visible = false; scene.add(arm); }
  const things = [
    { p: V(3.3, 1.45, 4.75), r: 1.9, on: () => true, label: () => S.heard ? 'Pick up the phone again' : 'Answer the phone', do() { S.heard = true; K.done(); sound.play('locked', { v: 1, bus: 'tape' }); K.hush(); K.dir(['TELEPHONE', 'Come out of the chemist. The postbox on your left has what you want.'], ['TELEPHONE', 'Not the one on your right. That one is not a postbox.']); } },
    { p: V(-1.3, 1.16, -4.5), r: 1.6, on: () => !S.crank, label: 'Reach into the postbox', do() { S.crank = true; K.done(); sound.play('key', { v: .8, rate: .6, bus: 'tape' }); line('Two brass handles, tied with a label: CLOCK.', 5);  } },
    { p: V(6.6, 1.16, -4.5), r: 1.6, on: () => true, label: 'Reach into the postbox', do: grab },
    { p: V(wx - .33, 1, wz), r: 1.8, on: () => true, label: () => S.crank ? 'Move the hour hand' : 'Use the clock gear', do() { S.crank ? turn(60, 0) : line('Both handles are missing.'); } },
    { p: V(wx + .33, 1, wz), r: 1.8, on: () => S.crank, label: 'Move the minute hand', do() { turn(5, 1); } },
    { p: V(-6.75, 1.5, -5.25), r: 1.9, on: () => !S.in, label: 'Ask to be let in', do() { S.asked = true; const t = seenTime(); K.hush(); if (t[0] === 8 && t[1] === 20) { S.in = true; K.done(); K.fact('usher', 1); K.dir(['USHER', 'Twenty past eight. Thank you, sir.'], ['USHER', 'You are not on the list. The understudy is on the list.'], ['USHER', 'Oh. I do beg your pardon. Go in.']); sound.play('dooropen', { v: .9, at: V(-8.4, 1, -5.8) }); } else K.dir(['USHER', `It is only ${words(t)}, sir. I can see the clock from here.`], ['USHER', 'Doors at twenty past eight.']); } },
    { p: V(-8.4, 1.3, -5.7), r: 2, on: () => true, label: () => S.in ? 'Go in' : 'Try the doors', do() { if (S.in) K.next(); else { sound.play('locked', { v: 1, at: V(-8.4, 1, -5.8) }); line('Locked until the usher says so.'); } } },
    { p: V(.9 - 1.7, 1.3, 5.7), r: 1.6, on: () => true, label: 'Look into the shop', do() { line('Pell & Daughter. The window is painted on. Your torch is still moving about inside.', 5); } },
  ];

  /* ---------- crossing ---------- */
  const LIMIT = 12;
  const settle = () => { for (const c of crowd) { const n = S.cross; const d = Math.hypot(P.p.x - c.x, P.p.z - c.z); if (n > 3 && d > 1.5) { const s = Math.min(1.15, d - 1.1); c.x += (P.p.x - c.x) / d * s; c.z += (P.p.z - c.z) / d * s; } } };
  const crossed = side => {
    S.side = side; S.cross++; Z.tear = .75; tape.u.flop.value = side < 0 ? 1 : 0; sound.play('tear' + (1 + S.cross % 3), { v: .5, bus: 'tape' }); settle(); for (const c of crowd) c.turned = clamp(S.cross / 4, 0, 1); if (S.cross > 1) for (let i = 0; i < 4; i++) sound.play('snow' + i, { v: .5, rate: .7, at: V(crowd[i].x, .1, crowd[i].z), delay: i * .05 });
    if (S.cross === 1) K.dir('Careful. That is the line.');
    if (S.cross === 2) K.dir('They count, you know. The extras.');
    if (S.cross === LIMIT - 3) K.dir('Three more.');
    if (S.cross >= LIMIT) { sound.play('sting3', { v: 1, bus: 'tape' }); K.slate('CUT', 'Too many crossings', reset); }
  };
  const reset = () => { S.cross = 3; S.side = 1; tape.u.flop.value = 0; P.p.x = -4; P.p.z = 2.6; P.yaw = -1.4; P.still = false; for (const c of crowd) { c.x = c.x0; c.z = c.z0; c.turned = .75; } };

  let ring = 3.5;
  return {
    scene, things, S, spawn: { x: .9, z: 4.4, yaw: -1.25, pitch: .02 }, cols: () => cols.concat(crowd.map(c => wall(c.x - .16, c.x + .16, c.z - .16, c.z + .16, false))), torch: () => 5, turn, seenTime, crossed,
    label: () => `SC 63  TK 1${S.side < 0 ? '  FLOPPED' : ''}`,
    goal: () => S.in ? 'He said go in.' : !S.crank ? (S.heard ? 'Stand in the chemist\'s doorway, then. Which one is on your left?' : 'It is for you.') : 'Where is the usher standing when he looks at that clock?',
    enter() {},
    step(run) { sound.play('snow' + Math.floor(Math.random() * 5), { v: run ? .8 : .55, rate: rand(.85, 1.05), at: V(P.p.x, .1, P.p.z) }); K.footstep(run, .5); }, // wood, on snow
    ground: (x, z) => smooth(4, 4.5, Math.abs(z)) * .13,
    override(dt) {
      if (!S.grab) return false; S.grab += dt; const g = S.grab, h = V(6.6, 1.15, -4.45); cam.position.lerp(V(6.6, 1.2, -4.0 + Math.min(0, -.12 * (g - .4))), 1 - Math.exp(-14 * dt)); cam.position.x += rand(-.02, .02) * g; cam.lookAt(h); K.torch.position.copy(cam.position); K.torch.target.position.copy(h); K.torch.intensity = 3; K.hand.visible = false; arm.visible = true; arm.position.z = -4.62 + smooth(0, .22, g) * .3; tape.u.near.value = 1;
      if (g > 1.25) { arm.visible = false; S.grab = 0; Z.near = 0; K.slate('CUT', 'The other left', () => { reset(); S.cross = Math.max(3, S.cross); }); } return true;
    },
    update(dt) {
      const s = P.p.z < -.12 ? -1 : P.p.z > .12 ? 1 : S.side; if (s !== S.side) { crossed(s); if (Z.mode !== 'play') return; }
      snowing(dt, Z.t); hh.rotation.z = damp(hh.rotation.z, -S.ha, 6, dt); mh.rotation.z = damp(mh.rotation.z, -S.ma, 6, dt); if (S.ha + hh.rotation.z > 4) hh.rotation.z -= 6.283; if (S.ha + hh.rotation.z < -4) hh.rotation.z += 6.283; if (S.ma + mh.rotation.z > 4) mh.rotation.z -= 6.283; if (S.ma + mh.rotation.z < -4) mh.rotation.z += 6.283;
      if (!S.heard) { ring -= dt; hs.rotation.z = ring > 1.2 && ring < 1.9 ? Math.sin(Z.t * 90) * .05 : 0; if (ring <= 0) { ring = 3.2; for (const d of [0, .11, .22, .33, .6, .71, .82, .93]) sound.play('phone', { v: .5, rate: 1.5, at: V(3.3, 1.4, 4.7), delay: d }); } }
      let near = 0; for (const c of crowd) { // they turn a little more each time, and never while you watch
        const to = Math.atan2(P.p.x - c.x, P.p.z - c.z), d = Math.hypot(P.p.x - c.x, P.p.z - c.z), away = to + Math.PI + c.away - .25; let want = away + (Math.atan2(Math.sin(to - away), Math.cos(to - away))) * (c.turned || 0); const vx = c.x - cam.position.x, vz = c.z - cam.position.z, see = (vx * K.fwd.x + vz * K.fwd.z) / Math.hypot(vx, vz) > .72;
        if (!see || !c.placed) { c.p.root.position.set(c.x, .02 + smooth(4, 4.5, Math.abs(c.z)) * .13, c.z); c.p.root.rotation.y = want; c.placed = true; c.p.head.rotation.y = 0; } else if (c.turned > .7) { const dd = Math.atan2(Math.sin(to - c.p.root.rotation.y), Math.cos(to - c.p.root.rotation.y)); c.p.head.rotation.y = damp(c.p.head.rotation.y, clamp(dd, -1.2, 1.2), 1.4, dt); }
        c.breath -= dt; if (c.breath <= 0) { c.breath = rand(2.6, 3.8); puff(c.x, 1.5 * c.p.root.scale.y, c.z, c.p.root.rotation.y + c.p.head.rotation.y); } near = Math.max(near, clamp(1 - (d - 1) / 3, 0, 1) * (c.turned || 0)); }
      Z.near = damp(Z.near || 0, near * .8, 3, dt); usher.head.rotation.y = damp(usher.head.rotation.y, clamp(Math.atan2(P.p.x + 6.75, P.p.z + 5.25), -1.2, 1.2), 3, dt); S.blink -= dt; if (S.blink < 0) { S.blink = 3.1; puff(-6.75, 1.55, -5.25, usher.head.rotation.y); }
      for (const p of puffs) { p.life += dt; const l = p.life / 1.6; p.material.opacity = l < 1 ? Math.sin(l * Math.PI) * .26 : 0; if (l < 1) { p.position.x += p.dx * dt; p.position.z += p.dz * dt; p.position.y += .16 * dt; p.scale.setScalar(.08 + l * .26); } }
      const f = Math.random() < .03 ? .35 : 1; S.neon.color.setRGB(2.6 * f, 2.1 * f, 1.4 * f); regL.intensity = 26 * f; for (const [i, d] of doors.entries()) d.rotation.y = damp(d.rotation.y, S.in ? (i ? 1 : -1) * -1.25 : 0, 3, dt);
      sound.loop('wind', .42, { dull: 900 }); sound.loop('monitor', Z.near * .16, { bus: 'tape' }); sound.loop('cello', S.cross >= 8 ? .16 + (S.cross - 8) * .06 : 0, { bus: 'tape', rate: .75 });
      if (P.p.x > 13.9) P.p.x = 13.9;
    },
    warm() { arm.visible = true; tape.render(scene, cam); arm.visible = false; tape.render(scene, cam); },
  };
}
