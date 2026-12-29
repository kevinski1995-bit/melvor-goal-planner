#!/usr/bin/env python3
"""p61d.py <js folder> (js61c -> js61d): potions are a way to money as long as the goal needs what making them trains (herbal): the levels or the mastery for a Potion IV, Herblore 99, a mastery of Herblore. Without that Perfect Swing Potion IV took
61 h instead of 19 h: the thousands of potions that its mastery takes are there anyway, and what is paid for with them is their own second ingredient"""
import sys
J=sys.argv[1]
def edit(f,l):
    p=f'{J}/{f}'; s=open(p).read()
    for a,b,*n in l:
        n=n[0] if n else 1; assert s.count(a)==n,(f,s.count(a),a[:110]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('core.js',[("this.brewer = this.THIEV = this.ATT =","this.brewer = this.herbal_ = this.THIEV = this.ATT =")])
edit('planner.js',[
 ("cg && z.a.skill !== this.brewer && (this.barred","cg && this.herbal(null, z.a) && (this.barred"),
 ("if (f > 0 && a.skill !== this.brewer) S.gp.push([a, w / f, rq])      // (potions are no way to money: the herbs for them are only without end for training)","if (f > 0 && this.herbal(null, a)) S.gp.push([a, w / f, rq])"),
 ("if (a.kind === 'combat' || a.skill === this.brewer || !ok(a)) continue; const r = this.rec(st, a, 0, NOGEAR); if (!r) continue; if (r.neg.length","if (a.kind === 'combat' || !this.herbal(null, a) || !ok(a)) continue; const r = this.rec(st, a, 0, NOGEAR); if (!r) continue; if (r.neg.length"),
 ("    const at = this.finger(st); if (O.at === at) return O;","    const at = this.finger(st), H = this.brewer; if (O.at === at && !O.some(z => z[0].skill === H && !this.herbal(st, z[0]))) return O;"),
 ("      const a = this.tier(st, z[0].key); let b = 0, c = -1; for (const i of z[3] > 0 ?","      const a = this.tier(st, z[0].key); if (a.skill === H && !this.herbal(st, a)) continue; let b = 0, c = -1; for (const i of z[3] > 0 ?"),
 ("for (const z of this.src_.gp) if (z[1] < b && z[1] > 0 && !z[2].every(q => this.has(st, q))) {","for (const z of this.src_.gp) if (z[1] < b && z[1] > 0 && !z[2].every(q => this.has(st, q)) && this.herbal(st, z[0])) {"),
 ("  /* money with what is there at st: the best variants","""  /* potions as a way to money: the herbs for them count as without end for the training of Herblore only (kko: Farming runs in the background and brings them). So they are one as long as the goal needs what making this one trains, else 27'000 of them
     paid 10M GP in a new game (900k an hour, out of nothing). st: null = at any time */
  herbal(st, a) {
    const H = this.brewer; if (a.skill !== H) return true; let B = this.herbal_; if (!B) {
      const G = this.goal, m = new Map(), put = (t, i, x) => { if (t === 0 && i === H) B[0] = Math.max(B[0], x); else if (t === 1 && this.T.mskill[i] === H) m.set(i, Math.max(m.get(i) || 0, x)) }; B = this.herbal_ = [0, m, 0]
      for (const [s, x] of G.xp || []) put(0, s, x); for (const [i, x] of G.mxp || []) put(1, i, x); for (const [s, x] of G.fill || []) if (s === H) B[2] = x
      for (const [i] of G.items || []) for (const b of this.T.acts) if (b.skill === H && (b.out || []).some(o => o[0] === i)) for (const [t, j, x] of b.reqs) put(t, j, x)
    }
    if (!st) return B[0] > 0 || B[2] > 0 || B[1].has(a.m); return st.xp[H] < B[0] - 1 || B[2] > 0 && st.pool[H] < B[2] || (B[1].get(a.m) || 0) > st.mxp[a.m] + 1
  }
  /* money with what is there at st: the best variants"""),
])
edit('search.js',[("x.u.length === 5 && a.skill === this.brewer ? { h: 1 }","x.u.length === 5 && !this.herbal(A, a) ? { h: 1 }")])
edit('spread.js',[("P.funds(A) + 1000 && P.act(x.a).skill !== P.brewer)","P.funds(A) + 1000 && P.herbal(A, P.act(x.a)))")])
print('p61d ok')
