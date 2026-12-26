#!/usr/bin/env python3
# p52s: a mastery pool that has to be filled (goal 'pool'): the lines of strive that go another way to the main thing of the plan (mainly, roads, graft) know it, too: the pool filled by another action,
# with what only the old action needed taken out at once (Bronze Bars with 52 h of copper and tin against Gold Bars)
import sys
J = sys.argv[1]
def sub(f, l):
    p = J + '/' + f; s = open(p).read()
    for a, b in l:
        assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    open(p, 'w').write(s)
sub('search.js', [
 ("if (x.k !== 'do' || x.a === 'AGI' || !['have', 'gp', 'xp'].includes(x.u[0])) return; const i = x.u[0] === 'gp' ? -1 : x.u[0] === 'xp' ? -2 - x.u[1] : x.u[1],", "if (x.k !== 'do' || x.a === 'AGI' || !['have', 'gp', 'xp', 'fill'].includes(x.u[0])) return; const i = x.u[0] === 'gp' ? -1 : x.u[0] === 'xp' ? -2 - x.u[1] : x.u[0] === 'fill' ? -1000 - x.u[1] : x.u[1],"),
 ("l = [...W].map(([a, w]) => [w[0] * 4 ** (had.get(i + a) || 0) * Math.exp(R.next()), a, w])", "l = [...W].filter(([a]) => i > -1000 || a !== best.genes[k].a).map(([a, w]) => [w[0] * 4 ** (had.get(i + a) || 0) * Math.exp(R.next()), a, w])"),
 ("/* what the plan spends its time on, one of the three longest things: [item, -1 for GP or -2 - skill,", "/* what the plan spends its time on, one of the three longest things: [item, -1 for GP, -2 - skill, or -1000 - skill for its mastery pool,"),
 ("W = this.roads(st, i, Math.max(1, n - (i < -1 ? st.xp[-2 - i] : i < 0 ? st.gp : st.items[i])))", "W = this.roads(st, i, Math.max(1, n - (i <= -1000 ? st.pool[-1000 - i] : i < -1 ? st.xp[-2 - i] : i < 0 ? st.gp : st.items[i])))"),
 ("const q = this.clone(p); q.genes = g; return this.repair(q, 20 * p.T, Math.min(from, q.snap.length - 1), 200) ? q : null", "const q = this.clone(p); q.genes = g; return this.repair(q, 20 * p.T, Math.min(from, q.snap.length - 1), 200) ? u[0] === 'fill' ? this.excess(q, 1) : q : null      // (fill: what the old action was fed with is of no use any more)"),
])
sub('planner.js', [
 ("const M = new Map(), name = a => a.kind === 'combat' ? a.key.slice(0, a.key.lastIndexOf(':')) : a.key, l = i < -1 ?", "const M = new Map(), name = a => a.kind === 'combat' ? a.key.slice(0, a.key.lastIndexOf(':')) : a.key; if (i <= -1000) { for (const z of this.fill_ && this.fill_[-1000 - i] || []) { const t = z[0] * more + this.ulock(st, z[2]); if (t < 1e15) M.set(z[1].key, [t, z[1]]) } return M } const l = i < -1 ?"),
 ("/* the ways to come by item i, by GP (i = -1) or by experience in skill s (i = -2 - s),", "/* the ways to come by item i, by GP (i = -1), by experience in skill s (i = -2 - s) or by its mastery pool (i = -1000 - s),"),
])
print('ok')
