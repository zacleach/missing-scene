// The stairwell as a block of cells, half a metre each, and the rules for getting about in it whichever way is down.
export const N = 40; // cells along each side
export const DIR = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], neg = a => [-a[0], -a[1], -a[2]];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const idx = (x, y, z) => x + N * (y + N * z), key = (c, g) => idx(...c) * 6 + g, dirOf = v => DIR.findIndex(d => d[0] === Math.round(v[0]) && d[1] === Math.round(v[1]) && d[2] === Math.round(v[2]));
const TALL = 4, DROP = 15;

export function carve(seed) {
  let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646, int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const V = new Uint8Array(N * N * N), get = (x, y, z) => x < 0 || y < 0 || z < 0 || x >= N || y >= N || z >= N ? 1 : V[idx(x, y, z)], set = (c, v = 1) => { if (c.every(q => q >= 0 && q < N)) V[idx(...c)] = v; };
  for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) if (Math.min(x, y, z) < 1 || Math.max(x, y, z) > N - 2) V[idx(x, y, z)] = 1;
  const slabs = [], flights = [];
  // landings: flat slabs growing out of the walls, facing every way
  for (let i = 0; i < 15; i++) {
    const up = i % 3, a = (up + 1) % 3, b = (up + 2) % 3, h = int(6, N - 8), la = int(8, 17), lb = int(5, 10), fromHigh = rnd() < .5, a0 = fromHigh ? N - 1 - la : 0, b0 = int(1, N - 2 - lb);
    for (let p = 0; p < la; p++) for (let q = 0; q < lb; q++) for (let t = 0; t < 2; t++) { const c = [0, 0, 0]; c[up] = h + t; c[a] = a0 + p; c[b] = b0 + q; set(c); }
    slabs.push({ up, a, b, h, a0, la, b0, lb });
  }
  // flights: a solid zigzag is a staircase from two different floors
  for (let i = 0; i < 15; i++) {
    const w = i % 3, u = (w + 1) % 3, v = (w + 2) % 3, sl = slabs[int(0, slabs.length - 1)], len = int(11, 23), wide = 4, su = rnd() < .5 ? 1 : -1, sv = rnd() < .5 ? 1 : -1;
    const c0 = [int(2, N - 3), int(2, N - 3), int(2, N - 3)]; if (rnd() < .8) { c0[sl.up] = sl.h + (rnd() < .5 ? 1 : 0); c0[sl.a] = sl.a0 + int(0, sl.la); c0[sl.b] = sl.b0 + int(0, sl.lb); } c0[w] = Math.min(N - 2 - wide, Math.max(1, c0[w]));
    const cells = []; for (let n = 0; n < len; n++) for (let k = 0; k < wide; k++) for (const d of [0, 1]) { const c = [0, 0, 0]; c[w] = c0[w] + k; c[u] = c0[u] + su * (n + d); c[v] = c0[v] + sv * n; cells.push(c); }
    for (const c of cells) set(c); flights.push({ w, u, v, c0, len, wide, su, sv });
  }
  // a few columns
  for (let i = 0; i < 5; i++) { const up = i % 3, a = (up + 1) % 3, b = (up + 2) % 3, p = int(8, N - 10), q = int(8, N - 10); for (let h = 0; h < N; h++) for (let m = 0; m < 2; m++) for (let n = 0; n < 2; n++) { const c = [0, 0, 0]; c[up] = h; c[a] = p + m; c[b] = q + n; set(c); } }
  return { V, get, slabs, flights, rnd };
}

// c is the cell your feet are in, g the direction that is down for you
export function rules(get) {
  const free = (c, g) => { const u = neg(DIR[g]); for (let i = 0; i < TALL; i++) if (get(...add(c, u, i))) return false; return true; };
  const stand = (c, g) => free(c, g) && get(...add(c, DIR[g]));
  const fall = (c, g, max = DROP) => { for (let i = 0; i <= max; i++) { if (get(...add(c, DIR[g]))) return c; c = add(c, DIR[g]); } return null; };
  const sides = g => [0, 1, 2, 3, 4, 5].filter(i => (i >> 1) !== (g >> 1));
  const steps = (c, g) => { const o = [], u = neg(DIR[g]); for (const s of sides(g)) { const n = add(c, DIR[s]); if (free(n, g)) { const f = fall(n, g); if (f) o.push(f); } else { const h = add(n, u); if (!get(...add(c, u, TALL)) && free(h, g)) o.push(h); } } return o; };
  const roll = (c, g, to) => { // turn about the middle of the body, then drop
    const u = neg(DIR[g]), mid = add(c, u, 1), nu = neg(DIR[to]); for (const k of [-1, -2, 0, -3]) { const f = add(mid, nu, k); if (free(f, to)) return fall(f, to); } return null; };
  const flood = (c, g, rolls = true) => { const seen = new Map([[key(c, g), { c, g, r: 0, from: null, d: 0 }]]), lv = [[seen.get(key(c, g))]]; const all = []; for (let r = 0; r < lv.length; r++) { const q = lv[r]; for (let h = 0; h < q.length; h++) { const n = q[h]; all.push(n); for (const s of steps(n.c, n.g)) { const k = key(s, n.g); if (!seen.has(k)) { const m = { c: s, g: n.g, r, from: n, d: n.d + 1 }; seen.set(k, m); q.push(m); } } if (rolls) for (const to of sides(n.g)) { const s = roll(n.c, n.g, to); if (s) { const k = key(s, to); if (!seen.has(k)) { const m = { c: s, g: to, r: r + 1, from: n, d: n.d + 1, rolled: true }; seen.set(k, m); (lv[r + 1] || (lv[r + 1] = [])).push(m); } } } } } return { seen, all }; };
  return { free, stand, fall, sides, steps, roll, flood };
}
