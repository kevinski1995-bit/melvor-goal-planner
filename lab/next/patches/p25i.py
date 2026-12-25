# p25i.py <js dir with p25h>: what a repair adds must not bring kinds of loot that then ask for a slot each for the rest of the plan
import sys
D=sys.argv[1]
def edit(f,l):
    s=open(D+'/'+f).read()
    for a,b,n in l:
        assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(D+'/'+f,'w').write(s)
edit('planner.js',[
("const p = this.slotp, b = st.bank, c = Math.min(3e4, (p[Math.min(p.length - 1, b + 1)] - p[b]) * this.cg); if (!(c > 1)) return 0; let n = 0\n    for (const [i, q] of this.brings(z[0])) { if (st.items[i] > 1e-9) continue; const h = q * t; if (h > 1e-3 && this.stays(i, h)) n += h < 1 ? h : 1 } return n * c\n  }",
 "const p = this.slotp, b = st.bank, c = Math.min(3e4, Math.max(this.berth || 0, (p[Math.min(p.length - 1, b + 1)] - p[b]) * this.cg)); return c > 1 ? this.crowds(st, z[0], t) * c : 0\n  }\n  /* kinds of loot that ask for a place of their own from now on when the action a goes on for t seconds */\n  crowds(st, a, t) { let n = 0; for (const [i, q] of this.brings(a)) { const x = st.items[i], h = x + q * t; if (!(h > 1e-3) || !this.stays(i, h) || x > 1e-9 && this.stays(i, x)) continue; n += h < 1 ? h : 1 } return n }\n  /* seconds that one more slot costs at the end of the plan: at the best way to money that the plan itself uses */\n  berths(pl) {\n    let B = 0, r = 1 / Math.max(this.cg, 1e-9); for (const x of pl.genes) if (x.k === 'slots' && x.n > B) B = x.n; if (!B || this.loot === Infinity) return 0; const q = pl.from && pl.from.snap.length > pl.from.genes.length ? pl.from : pl, S = q.snap; for (let k = 0; k < q.genes.length && S[k + 1]; k++) { const x = q.genes[k], t = S[k + 1][0] - S[k][0]; if (t > 300 && x.k === 'do' && x.u[0] === 'gp') r = Math.max(r, (this.funds(S[k + 1][1]) - this.funds(S[k][1])) / t) }\n    const p = this.slotp, b = Math.min(p.length - 2, B); return (p[b + 1] - p[b]) / r\n  }",1),
("    return w > 900 && w > 300 + 1.5 * this.now(st, i, n)\n","    const c = Math.min(3e4, this.berth || 0), y = c > 1 && w > 0 && w < 1e12 && x.a !== 'AGI' ? w + c * this.crowds(st, this.act(x.a), w) : w; return y > 900 && y > 300 + 1.5 * this.now(st, i, n)\n",1),
("this.stuck_ = new Map(); this.shut_ = new Set();","this.stuck_ = new Map(); const berth = this.berth; this.berth = this.berths(pl); this.shut_ = new Set();",1),
("end = ok => { this.ban = ban;","end = ok => { this.ban = ban; this.berth = berth;",1),
("!((this.fresh_ || this.lease) && x.k === 'item' && !this.gearItem[x.i] && !this.eqItem[x.i])","!((this.fresh_ || this.lease || pl.from) && x.k === 'item' && !this.gearItem[x.i] && !this.eqItem[x.i])",1),
])
