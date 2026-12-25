// Where the film cameras stand, what they can see, and whether there is a way across the stage in front of them.
export const W = 8, D = 6.5, Q = .5, HALF_W = Math.PI / 6, FAR = 10.5, NEAR = 1.5, REACH = 1.15;
export const dirs = o => { const a = o * Math.PI / 4; return [Math.sin(a), Math.cos(a)]; };
const hitBox = (ax, az, bx, bz, w) => { let t0 = 0, t1 = 1; const dx = bx - ax, dz = bz - az; for (const [o, d, lo, hi] of [[ax, dx, w.x0, w.x1], [az, dz, w.z0, w.z1]]) { if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) return false; } else { let a = (lo - o) / d, b = (hi - o) / d; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) return false; } } return true; };
export const clearLine = (ax, az, bx, bz, walls) => !walls.some(w => hitBox(ax, az, bx, bz, w));
export const sees = (c, o, x, z, walls, slack = 0) => { const [fx, fz] = dirs(o), dx = x - c.x, dz = z - c.z, f = dx * fx + dz * fz, s = Math.abs(dx * fz - dz * fx); return f > NEAR - slack && f < FAR + slack && s < f * Math.tan(HALF_W) * .95 + slack && clearLine(c.x, c.z, x, z, walls); };
export function lay(seed) {
  let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646, int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const walls = []; for (let i = 0; i < 9; i++) { const v = i % 2, L = int(5, 10) * Q, x = int(-13, 13) * Q, z = int(-10, 10) * Q; const w = v ? { x0: x - .06, x1: x + .06, z0: z - L / 2, z1: z + L / 2, v } : { x0: x - L / 2, x1: x + L / 2, z0: z - .06, z1: z + .06, v }; w.x0 = Math.max(-W, w.x0); w.x1 = Math.min(W, w.x1); w.z0 = Math.max(-D, w.z0); w.z1 = Math.min(D, w.z1); walls.push(w); }
  const far = (x, z, r) => walls.every(w => { const dx = x - Math.max(w.x0, Math.min(w.x1, x)), dz = z - Math.max(w.z0, Math.min(w.z1, z)); return Math.hypot(dx, dz) > r; });
  const cams = []; for (let t = 0; t < 400 && cams.length < 5; t++) { const x = int(-14, 14) * Q, z = int(-11, 11) * Q; if (far(x, z, .7) && cams.every(c => Math.hypot(c.x - x, c.z - z) > 3)) cams.push({ x, z, o: int(0, 7) }); }
  return { walls, cams, far, rnd };
}
export function solve({ walls, cams, far }, start, goal) {
  const nx = W * 4 - 1, nz = D * 4 - 1, X = i => -W + Q * .5 * 0 + (i + 1) * Q - 0, Zc = j => -D + (j + 1) * Q, I = 31, J = 25, cells = I * J, ok = new Uint8Array(cells);
  for (let j = 0; j < J; j++) for (let i = 0; i < I; i++) ok[j * I + i] = far(X(i), Zc(j), .3) && cams.every(c => Math.hypot(c.x - X(i), c.z - Zc(j)) > .5) ? 1 : 0;
  const vis = cams.map(c => Array.from({ length: 8 }, (_, o) => { const m = new Uint8Array(cells); for (let k = 0; k < cells; k++) if (ok[k] && sees(c, o, X(k % I), Zc(k / I | 0), walls)) m[k] = 1; return m; }));
  const comp = cams.map((c, n) => vis[n].map(m => { const id = new Int16Array(cells).fill(-1); let q = 0; for (let k = 0; k < cells; k++) { if (!m[k] || id[k] >= 0) continue; const st = [k]; id[k] = q; while (st.length) { const a = st.pop(), i = a % I; for (const b of [i ? a - 1 : -1, i < I - 1 ? a + 1 : -1, a - I, a + I]) if (b >= 0 && b < cells && m[b] && id[b] < 0) { id[b] = q; st.push(b); } } q++; } return id; }));
  const cellAt = (x, z) => Math.round((z + D) / Q - 1) * I + Math.round((x + W) / Q - 1), sc = cellAt(...start), gc = cellAt(...goal), near = cams.map(c => { const L = []; for (let k = 0; k < cells; k++) if (ok[k] && Math.hypot(c.x - X(k % I), c.z - Zc(k / I | 0)) < REACH) L.push(k); return L; });
  const o0 = cams.map(c => c.o); if (!vis[0][o0[0]][sc]) return null; const enc = (o, c, q) => o.reduce((a, v) => a * 8 + v, 0) * 5 * 40 + c * 40 + q, seen = new Map(), first = { o: o0, c: 0, q: comp[0][o0[0]][sc], n: 0, from: null, act: 'start' }; seen.set(enc(first.o, 0, first.q), first); const Lq = [first];
  for (let h = 0; h < Lq.length && h < 60000; h++) { const s = Lq[h], id = comp[s.c][s.o[s.c]]; if (id[gc] === s.q) { const p = []; let k = s; while (k) { p.unshift(k.act); k = k.from; } return { n: s.n, turns: p.filter(a => a[0] === 't').length, plan: p, states: h }; }
    const add = (o, c, q, act) => { const k = enc(o, c, q); if (!seen.has(k)) { const m = { o, c, q, n: s.n + 1, from: s, act }; seen.set(k, m); Lq.push(m); } };
    for (let c = 0; c < cams.length; c++) { if (c === s.c) continue; const v = vis[c][s.o[c]], ic = comp[c][s.o[c]], got = new Set(); for (let k = 0; k < cells; k++) if (id[k] === s.q && v[k] && !got.has(ic[k])) { got.add(ic[k]); add(s.o, c, ic[k], 'cut' + c); } if (near[c].some(k => id[k] === s.q)) { const o = s.o.slice(); o[c] = (o[c] + 1) % 8; add(o, s.c, s.q, 'turn' + c); } } }
  return null;
}
