#!/usr/bin/env python3
"""p88t.py <dir>: Denkfehler 115: a step that lacks a tablet for its last seconds may go on without it (e). Steps before it change afterwards, the step then lacks a third of what it is there for, and nothing asks again: 1'532 cooked Manta Ray (Octopus and Pig cook them) took 246 h instead of 1.6 h. Now a step that goes on without what it has used up and takes more than half an hour longer than it was allowed to asks for it once more"""
import sys
D=sys.argv[1]; f=D+'/planner.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# what was accepted when the step was allowed to go on without
rep("{ g[k] = { ...g[k], e: 1 }; return k }      // (it goes on without: less is lost than it takes to get more of it)","{ g[k] = { ...g[k], e: 1 }; if (this.waived_) this.waived_.set(g[k], z.spare); return k }      // (it goes on without: less is lost than it takes to get more of it)")
rep("const adv = this.adv_; this.adv_ = new Map();","const adv = this.adv_, waived = this.waived_; this.adv_ = new Map(); this.waived_ = new Map();")
rep("this.adv_ = adv; this.asks_ = asks;","this.adv_ = adv; this.waived_ = waived; this.asks_ = asks;")
# asked after every step of a changed plan
rep("pl.uses.push(this.usl); if (t2 >= this.upto)","pl.uses.push(this.usl); if (this.close && g[k].e && t2 - t > 1800 && this.slackened(pl, k)) { pl.snap.length = k + 1; pl.logs.length = pl.n.length = pl.uses.length = k; k--; continue } if (t2 >= this.upto)")
rep("  /* A block that fills up to an amount of its own from a poor source","""  /* Step k went on without what it had used up (e), as it may where only its last seconds are missing. Something before it has changed since, and now it does for hours what took minutes: it asks for what it lacks once more, at most twice for the same step. true: play it again */
  slackened(pl, k) {
    const x = pl.genes[k], [t, s] = pl.snap[k], u = x.u, d = pl.snap[k + 1][0] - t, q = u[0] === 'have' ? u[2] - s.items[u[1]] : u[0] === 'xp' ? u[2] - s.xp[u[1]] : u[0] === 'mxp' ? u[2] - s.mxp[u[1]] : 0; if (!x.c || x.a === 'AGI' || !(q > 0) || !this.waived_) return false
    const a = this.tier(s, x.a), r = a.kind === 'course' ? null : a.kind === 'combat' ? this.fight(s, a, this.levels(s), this.worn(s), undefined, this.finite, x.c) : this.rec(s, a, x.c, this.gearFor(s, a, x.c, u)), w = r && typeof r !== 'string' ? this.worth(a, r, u) : 0; if (!(w > 0)) return false
    const B = pl.from, j = B && B.snap.length > B.genes.length ? (B.at ||= new Map(B.genes.map((y, n) => [y, n]))).get(x) : undefined, lost = d - q / w; if (!(lost > 1800 + 1.5 * (this.waived_.get(x) || 0)) || j !== undefined && d < 1.5 * (B.snap[j + 1][0] - B.snap[j][0]) + 1800) return false
    const m = pl.waives ||= new Map(), id = [x.a, x.c, u[0], u[1]].join('|'), n = m.get(id) || 0; if (n > 1) return false; m.set(id, n + 1); pl.genes[k] = { ...x, e: 0 }; return true
  }
  /* A block that fills up to an amount of its own from a poor source""")
open(f,'w').write(s)
