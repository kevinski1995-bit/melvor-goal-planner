#!/usr/bin/env python3
"""p79e: what a herb of the plots is worth, and seeds of goals that come back in heaps (question of the mod thread, 31.12.: with a farm the plans for kko's 28 goals came out 45 h longer than with herbs without end)
- tilth: a Garum cost 25 s, a Barrentoe 67 s, whether the plots had anything to do or not. So the Merchant with his 1'500 herbs an hour looked like the best source for everything, and no potion was brewed. Now a herb costs next to nothing
  as long as neither Herblore nor herbs are asked for, and otherwise what the time of the plots is worth in the plan so far (furrow): nothing much while they stand idle for more than a quarter of it
- flush: seeds that a goal asks for were never planted (saved). With 100 Garum Seeds and 100 Barrentoe Seeds as goals the thief brings thousands of Garum Seeds until the last Barrentoe Seed is there: such seeds can be planted right away"""
import sys
D=sys.argv[1]; n=0
def patch(name,l):
    global n; f=f'{D}/{name}'; s=open(f).read()
    for a,b,*c in l:
        c=c[0] if c else 1; assert s.count(a)==c,(name,s.count(a),a[:90]); s=s.replace(a,b); n+=1
    open(f,'w').write(s)
patch('core.js',[
 ("this.farm = this.tilth = this.hour_ =","this.farm = this.tilth = this.flush = this.brews_ = this.hour_ ="),
 ("    this.gXp = new Float64Array(this.nS); for (const [s, x] of g.xp) this.gXp[s] = x\n","""    this.gXp = new Float64Array(this.nS); for (const [s, x] of g.xp) this.gXp[s] = x
    if (this.farm) { const H = this.brewer, made = new Set(); for (const a of this.T.acts) if (a.skill === H) for (const z of a.out || []) made.add(z[0]); this.brews_ = this.gXp[H] > 0 || (g.mxp || []).some(z => this.T.mskill[z[0]] === H) || (g.fill || []).some(z => z[0] === H) || g.items.some(z => this.leaf[z[0]] || made.has(z[0])); this.tilth = this.brews_ ? 0.3 : 0.01 }      // (does the goal ask for Herblore or for herbs?)
"""),
 ("  /* seeds that the goal asks for are not planted */\n  saved(z) { return this.gItem ? this.gItem[z.seed] || 0 : 0 }","""  /* seeds that the goal asks for are not planted, unless they come back in heaps (flush) */
  saved(z) { return this.gItem && !(this.flush && this.flush.has(z.seed)) ? this.gItem[z.seed] || 0 : 0 }
  /* things the goal asks for that come in heaps with another one it asks for: 100 Barrentoe Seeds from Bob the Farmer bring thousands of Garum Seeds. (once, from the start of the plan) */
  flushed(st) {
    const L = this.goal.items.map(([i, q]) => [i, q - st.items[i]]), F = this.flush = new Set(); this.prices(st); if (L.length > 1) { const own = new Set([...this.farm.of.values()].map(z => z.seed)), R = this.T.acts.filter(a => a.kind === 'thieving').map(a => { const r = this.rec(st, a, 0, []), m = new Map(); if (r) for (let n = 0; n < r.n; n++) if (r.iq[n] > 0) m.set(r.it[n], (m.get(r.it[n]) || 0) + r.iq[n]); return m })
      for (const [i, q] of L) if (q > 0) { let b = null, v = 0; for (const m of R) if ((m.get(i) || 0) > v) { v = m.get(i); b = m } if (b) for (const [j, w] of this.goal.items) if (j !== i && own.has(j) && (b.get(j) || 0) * q / v > 3 * w) F.add(j) } }
  }"""),
])
patch('planner.js',[
 ("this.stamp = new Float64Array(this.nI); this.usl = []; this.usedAt_ = new Int32Array(this.nI)\n","this.stamp = new Float64Array(this.nI); this.usl = []; this.usedAt_ = new Int32Array(this.nI); if (this.farm) this.flushed(this.start_)\n"),
])
patch('search.js',[
 ("    const long = this.lengthy(best); this.shelf_ = long ? 36 : 12; if (long","    this.furrow(best); const long = this.lengthy(best); this.shelf_ = long ? 36 : 12; if (long"),
 ("    if (this.lengthy(best)) best = this.avow(best); const end = Date.now() + 1000 * secs, R = this.rng, few","    this.furrow(best); if (this.lengthy(best)) best = this.avow(best); const end = Date.now() + 1000 * secs, R = this.rng, few"),
 ("  lengthy(p) { return","""  /* what a herb of the plots is worth from now on (tilth), after how much of their time plan p uses: next to nothing while they stand idle */
  furrow(p) {
    const F = this.farm, N = p.genes.length; if (!F || !this.brews_ || !(p.snap.length > N) || !F.start.f.length) return; const E = p.snap[N][1], m = E.fm, all = F.start.f.reduce((s, x) => s + Math.max(0, E.hr - x), 0); let used = 0; for (const z of F.of.values()) for (let k = 0; k < m.n[z.j]; k++) used += z.S[k]
    const t = 0.3 * Math.min(1, Math.max(0.03, all > 0 ? (used / all - 0.25) / 0.5 : 1)); if (t > 1.7 * this.tilth || this.tilth > 1.7 * t) { this.tilth = t; this.tariffs_ = this.pr_ = this.glanced_ = null }
  }
  lengthy(p) { return"""),
])
print(n,'changes')
