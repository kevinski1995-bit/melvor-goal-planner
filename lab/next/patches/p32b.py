# p32b.py <js folder>: the pool waits for one mastery (flag h of an 'ord' entry with an end x): in the plain game a level from about 80 to 94 on costs more than what fits above the 95 % step, so it is paid only when its own action has trained the rest. Until then the pool went to the next cheaper one, also in the
# middle of a chain of doles that had just filled it for this one (+ Masteries 99: the chain for the Magic Damage Potion was 5.7 h longer instead of 36.7 h shorter)
import sys
d=sys.argv[1]
def patch(f, l):
    s=open(d+'/'+f).read()
    for a,b,*n in l:
        n=n[0] if n else 1
        assert s.count(a)==n,(f,s.count(a),a[:80]); s=s.replace(a,b)
    open(d+'/'+f,'w').write(s)
patch('planner.js',[
 ("st.ord = g.l ? g.l : [g.x ? [g.m, g.x] : g.m,","st.ord = g.l ? g.l : [g.x ? g.h ? [g.m, g.x, 1] : [g.m, g.x] : g.m,"),
 ("return y && m.length ? { ...y, x: Math.min(y.x, m[1]) } : y })","return y && m.length ? { ...y, x: Math.min(y.x, m[1]), ...(m[2] ? { h: 1 } : {}) } : y })"),
 ("  /* mastery goals: the first one of the list (slowest to train first) whose next level","  /* the pool of skill s waits for this mastery (entry of order): the first one that is still open, with the flag h. Nothing goes to others until it is done, though its next level may cost more than what fits above the step and is paid only once its own action has trained the rest (see doles).\n     Only when the pool is full while something else runs, the first of the others gets a level: it would be lost otherwise */\n  awaits(st, s) { if (!st.ord) return null; for (const z of this.order(st, s) || NONE_) if (st.xp[s] >= z.need && this.toNext(st, z.m, z.x) > 0) return z.h ? z : null; return null }\n  /* mastery goals: the first one of the list (slowest to train first) whose next level"),
 ("  spendPool(st, s, pcap = 1, run = NONE_) {\n    const l = this.order(st, s), top = (pcap - 0.95) * this.cap[s]; let P = this.above(st, s); if (!l || !(P > 80)) return; const pay = (m, q) => { this.bestow(st, s, m, q); P -= q }\n",
  "  spendPool(st, s, pcap = 1, run = NONE_) {\n    const l = this.order(st, s), top = (pcap - 0.95) * this.cap[s]; let P = this.above(st, s); if (!l || !(P > 80)) return; const pay = (m, q) => { this.bestow(st, s, m, q); P -= q }\n    for (let H; H = this.awaits(st, s);) { let q = this.toNext(st, H.m, H.x); if (q <= P) { pay(H.m, q); continue } if (P < top - 2 || run.some(v => v[0] === H.m)) return; const z = l.find(z => z !== H && st.xp[s] >= z.need && (q = this.toNext(st, z.m, z.x)) > 0 && q <= P); if (z) pay(z.m, q); return }\n"),
 ("const y = this.payee(st, z, (most - 0.95) * this.cap[z]), P = this.above(st, z),","const H = this.awaits(st, z), y = H || this.payee(st, z, (most - 0.95) * this.cap[z]), P = this.above(st, z),"),
 ("const f = !y || this.scarce(st, z, (most - 0.95) * this.cap[z]);","const f = !H && (!y || this.scarce(st, z, (most - 0.95) * this.cap[z]));"),
 ("    let lim = -1; if (this.scarce(st, s, top)) lim =","    const H = this.awaits(st, s); let lim = -1; if (H) lim = H.m === a.m ? H.x : -1; else if (this.scarce(st, s, top)) lim ="),
])
patch('convert.js',[
 ("{ k: 'ord', l: g[1].map(([m, x]) => [this.M.get(m), x]) } : { k: 'ord', m: this.M.get(g[1]), ...(g[2] ? { x: g[2] } : {}) }","{ k: 'ord', l: g[1].map(([m, x, h]) => h ? [this.M.get(m), x, 1] : [this.M.get(m), x]) } : { k: 'ord', m: this.M.get(g[1]), ...(g[2] ? { x: g[2] } : {}), ...(g[3] ? { h: 1 } : {}) }"),
 ("['ord', g.l.map(([m, x]) => [T.mids[m], x])] : g.x ? ['ord', T.mids[g.m], g.x] : ['ord', T.mids[g.m]]","['ord', g.l.map(([m, x, h]) => h ? [T.mids[m], x, 1] : [T.mids[m], x])] : g.x ? ['ord', T.mids[g.m], g.x, ...(g.h ? [1] : [])] : ['ord', T.mids[g.m]]"),
])
patch('search.js',[
 ("const o = [{ k: 'ord', m }]; for (const [w, e] of steps)","const o = [{ k: 'ord', m, x: b.mxp[m], h: 1 }]; for (const [w, e] of steps)"),
])
