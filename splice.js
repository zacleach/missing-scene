// The strip of film you walk along: five candle shots (1 tall .. 5 gone out), one with no floor (6), one empty one that he starts in (7).
export const GAP = 6, HIS = 7;
export const START = { order: [4, 5, 1, 2, 7, 3, 6], him: 7 };
export const plays = o => { let l = 0; for (const s of o) if (s < 6) { if (s < l) return false; l = s; } return o.filter(s => s < 6).length === 5; };
// one cut: s = { order, held, him (the shot he is standing in), at (index of the shot you are in, -1 = cutting room, length = by the door) }, d = 1 towards the door, -1 back
export function cut(s, d) {
  const o = s.order.slice(), n = { order: o, held: 0, him: s.him, at: s.at, dead: false, moved: false }, carried = s.held === s.him;
  if (!s.held) { const j = s.at + d; if (j < 0 || j >= o.length) return null; n.held = o[j]; o.splice(j, 1); if (j < n.at) n.at--; }
  else { const j = d > 0 ? s.at + 1 : s.at; if (j < 0 || j > o.length) return null; o.splice(j, 0, s.held); if (j <= n.at) n.at++; }
  if (n.held === n.him || carried) return n; // he is in your hand, or was
  const h = o.indexOf(n.him), t = h + Math.sign(n.at - h); if (t === n.at) { n.dead = true; return n; } if (o[t] === GAP) return n; n.him = o[t]; n.moved = true; return n;
}
export function solve(start = START, cap = 400000) {
  const key = s => s.order.join('') + s.held + s.him + '_' + s.at, first = { ...start, held: 0, at: -1, p: null, a: '', n: 0 }, seen = new Set([key(first)]); let now = [first], next = [], count = 0;
  while (now.length) { for (let i = 0; i < now.length; i++) { const s = now[i]; if (++count > cap) return null; if (!s.held && plays(s.order) && s.at === s.order.length) { const r = []; let k = s; while (k) { if (k.a) r.unshift(k.a); k = k.p; } return { cuts: s.n, path: r, count }; }
    for (const d of [1, -1]) { const a = s.at + d; if (a >= -1 && a <= s.order.length && s.order[a] !== GAP && s.order[a] !== s.him) { const w = { ...s, at: a, p: s, a: d > 0 ? '>' : '<' }, k = key(w); if (!seen.has(k)) { seen.add(k); now.push(w); } } const c = cut(s, d); if (c && !c.dead) { const w = { ...c, p: s, a: (s.held ? 'put' : 'lift') + (d > 0 ? '>' : '<'), n: s.n + 1 }, k = key(w); if (!seen.has(k)) { seen.add(k); next.push(w); } } } }
    now = next; next = []; }
  return null;
}
