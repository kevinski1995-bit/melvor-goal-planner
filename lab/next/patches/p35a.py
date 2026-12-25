# p35a: the mastery pool leaves the rest of a mastery to the hands: gene {k:'ord', m, x, z:1}, outside ['ord', id, x, 2], entry [m, x, 2] of st.ord: the pool pays m up to x at its usual place, what is above only when nothing else of the skill is open
import sys
d = sys.argv[1]
def rep(f, pairs):
    s = open(f'{d}/{f}').read()
    for a, b in pairs:
        n = s.count(a); assert n == 1, (f, n, a[:90]); s = s.replace(a, b)
    open(f'{d}/{f}', 'w').write(s)
rep('planner.js', [
 ("if (g.k === 'ord') { st.ord = g.l ? g.l : [g.x ? g.h ? [g.m, g.x, 1] : [g.m, g.x] : g.m, ...(st.ord || []).filter(m => g.x ? m[0] !== g.m || m[1] !== g.x : m !== g.m)]; this.did = 1; return t }",
  "if (g.k === 'ord') { const o = st.ord || [], z = o.filter(m => m[2] === 2); st.ord = g.z ? [[g.m, g.x, 2], ...o.filter(m => m[2] !== 2 || m[0] !== g.m)] : g.l ? z.length ? [...g.l, ...z.filter(m => !g.l.some(v => v[2] === 2 && v[0] === m[0]))] : g.l : [g.x ? g.h ? [g.m, g.x, 1] : [g.m, g.x] : g.m, ...o.filter(m => m[2] === 2 || (g.x ? m[0] !== g.m || m[1] !== g.x : m !== g.m))]; this.did = 1; return t }"),
 ("  /* the same with those first that the plan puts first (gene 'ord'), with x only up to this amount: the first levels are the slowest ones */",
  "  /* the same with those first that the plan puts first (gene 'ord'), with x only up to this amount: the first levels are the slowest ones. An entry [m, x, 2] (gene with z) leaves what m lacks above x to its own action:\n     the pool pays m up to x where it stands anyway, and the rest only when nothing else of the skill is open */"),
 ("if (!r) z.set(s, r = [...o.map(m => { const y = l.find(y => y.m === (m[0] ?? m)); return y && m.length ? { ...y, x: Math.min(y.x, m[1]), ...(m[2] ? { h: 1 } : {}) } : y }).filter(y => y), ...l.filter(y => !o.includes(y.m))]); return r",
  "if (!r) { const w = new Map(o.filter(m => m[2] === 2).map(m => [m[0], m[1]])), cut = y => y && w.has(y.m) ? { ...y, x: Math.min(y.x, w.get(y.m)) } : y; z.set(s, r = [...o.filter(m => m[2] !== 2).map(m => { const y = l.find(y => y.m === (m[0] ?? m)); return cut(y && m.length ? { ...y, x: Math.min(y.x, m[1]), ...(m[2] ? { h: 1 } : {}) } : y) }).filter(y => y), ...l.filter(y => !o.includes(y.m)).map(cut), ...l.filter(y => w.has(y.m))]) } return r"),
])
rep('convert.js', [
 ("...(g[2] ? { x: g[2] } : {}), ...(g[3] ? { h: 1 } : {}) }", "...(g[2] ? { x: g[2] } : {}), ...(g[3] === 2 ? { z: 1 } : g[3] ? { h: 1 } : {}) }"),
 ("{ k: 'ord', l: g[1].map(([m, x, h]) => h ? [this.M.get(m), x, 1] : [this.M.get(m), x]) }", "{ k: 'ord', l: g[1].map(([m, x, h]) => h ? [this.M.get(m), x, h] : [this.M.get(m), x]) }"),
 ("['ord', g.l.map(([m, x, h]) => h ? [T.mids[m], x, 1] : [T.mids[m], x])]", "['ord', g.l.map(([m, x, h]) => h ? [T.mids[m], x, h] : [T.mids[m], x])]"),
 ("['ord', T.mids[g.m], g.x, ...(g.h ? [1] : [])]", "['ord', T.mids[g.m], g.x, ...(g.z ? [2] : g.h ? [1] : [])]"),
 ("if (g.k === 'ord') { if (g.l)", "if (g.k === 'ord') { if (g.z) out.push([t, 'poolupto', T.mids[g.m], P.level(g.x)]); else if (g.l)"),
])
print('ok')
