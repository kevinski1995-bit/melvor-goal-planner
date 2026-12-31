#!/usr/bin/env python3
"""p83j.py <js folder>: (on js83i) the plan for the herbs knows that seeds have to be there first: the plots grow a herb only from the time its seeds can be got (herbmix), and seeds are got so early that what is wanted of them is ripe when it is brewed (sow)"""
import sys
D=sys.argv[1].rstrip('/')+'/'
def r(f,a,b,n=1):
    s=open(D+f).read(); assert s.count(a)==n,(f,a[:70],s.count(a)); open(D+f,'w').write(s.replace(a,b))
f='search.js'
# herbmix: from when each herb can grow
r(f,"  herbmix(p, rest, X0, top) {","  herbmix(p, rest, X0, top, at = []) {")
r(f,"T: how long the plan ends up with the first of them (the longer it is, the more has grown) */","T: how long the plan ends up with the first of them (the longer it is, the more has grown). at: [block, its time, what a seed of each herb costs then] */")
r(f,"const solve = T => { const R = [], A = room(T, 0); for (const v of L) for (const w of L) {","""const since = new Map(L.map(v => { const have = Math.max(0, S0.items[v.f.seed] - this.saved(v.f)), n = this.seedling(v.f, S0, 20000), lack = n - have; let t = Infinity; if (lack > 0) for (const [, t0, c] of at) t = Math.min(t, t0 + lack * c.get(v.f)); return [v, Math.max(v.f.from, t < Infinity ? t * lack / n : 0)] }))      // when the plots can begin with it: seeds first
    const solve = T => { const R = []; for (const v of L) for (const w of L) { const A = room(T, Math.min(since.get(v), since.get(w)));""")
r(f,"const Rv = room(T, v.f.from), Rw = room(T, w.f.from), one = v === w","const Rv = room(T, since.get(v)), Rw = room(T, since.get(w)), one = v === w")
r(f,"grown: v => grown(v, room(T, v.f.from)) }","grown: v => grown(v, room(T, since.get(v))) }")
# sow: the prices of the seeds first
a="""    /* seeds that the plots lack until they keep themselves up: got when they cost least (a plan that trains Thieving anyway has them quicker later), as long as that is less than what the thief needs for the herbs. at: [block, price of every seed there] */
    const at = [0, 0.02, 0.05, 0.1, 0.17, 0.25, 0.35, 0.5].map(x => { let k = 0; while (k < g.length && S[k][0] < x * p.T) k++; return k }).filter((k, n, l) => l.indexOf(k) === n).map(k => { this.glance(p, k); const c = new Map(); for (const f of F.of.values()) c.set(f, this.ci[f.seed]); return [k, S[k][0], c] }), rare = new Map(); """
s=open(D+f).read(); assert s.count(a)==1; s=s.replace(a,"    const rare = new Map(); ")
b="    const rest0 = Math.max(0.02 * p.T, p.T - brew - fetch), low = "
assert s.count(b)==1
s=s.replace(b,"""    /* seeds that the plots lack until they keep themselves up: got when they cost least (a plan that trains Thieving anyway has them quicker later), but early enough for all that is to grow from them, and as long as that is less than what the thief needs for the herbs. at: [block, its time, price of every seed there] */
    const at = [0, 0.02, 0.05, 0.1, 0.17, 0.25, 0.35, 0.5, 0.65].map(x => { let k = 0; while (k < g.length && S[k][0] < x * p.T) k++; return k }).filter((k, n, l) => l.indexOf(k) === n).map(k => { this.glance(p, k); const c = new Map(); for (const f of F.of.values()) c.set(f, this.ci[f.seed]); return [k, S[k][0], c] })
"""+b)
open(D+f,'w').write(s)
r(f,"this.herbmix(p, rest0, low, top) : null","this.herbmix(p, rest0, low, top, at) : null")
r(f,"const seeds = (m, tight) => { const l = [], a = new Map(m); for (const [i, q] of other) a.set(i, (a.get(i) || 0) + q); for (const [i, q] of a) {","""const grows = (f, q) => { const n0 = S[0][1].fm.n[f.j]; let n = 0, t = 0; do { if (f.S.length <= n0 + n + 1) this.tended(f, n0 + n + 64); t += f.S[n0 + n]; n++ } while (n < 5000 && f.Y[n0 + n] - f.Y[n0] < q); return t }
    const seeds = (m, tight) => { const l = [], a = new Map(m); for (const [i, q] of other) a.set(i, (a.get(i) || 0) + q); let need = 0; for (const [i, q] of a) if (F.of.has(i)) need += grows(F.of.get(i), q) / F.start.f.length; for (const [i, q] of a) {""")
r(f,"for (const [k, t, c] of at) { const w = lack * c.get(f) + (tight ? 0.4 : 0.03) * t;","for (const [k, t, c] of at) { const x = lack * c.get(f), w = x + (tight ? 0.4 : 0.03) * t + Math.max(0, t + x + 1.1 * need - Math.max(p.T - brew, 0.5 * p.T));")
