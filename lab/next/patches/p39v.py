# p39v.py <js folder>: 1. (vends, 'h') a block for experience may also pay for the GP that the goal itself asks for: the last blocks ('goal') count as blocks for money there. 2. renounce takes a share of 6 % of the time (was 15 % and 4 s), and a plan without the skill that is far behind is not polished
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("const cut = []; for (const [m, v, d, c] of M) if (m > k && q > 0)","const cut = []; for (const [m, v, d, c] of paid) if (m > k && q > 0)")
r("    const open = k => rest[k] > 0 && this.toils(g[k]), own = new Map()","    const paid = M.slice(); if (this.goal.gp > 0) g.forEach((x, k) => { if (x.k !== 'do' || x.u[0] !== 'goal' || !this.earns(x.u) || !(len(k) > 60)) return; const v = this.funds(S[k + 1][1]) - this.funds(S[k][1]); let c = len(k); if (!(v > 0)) return; T.skills.forEach((_, z) => { const y = S[k + 1][1].xp[z] - S[k][1].xp[z]; if (y > 0) c -= this.eased(p, k, z, y) }); paid.push([k, v, len(k), c]) })      // the GP the goal asks for are earned in its last blocks\n    const open = k => rest[k] > 0 && this.toils(g[k]), own = new Map()")
r("(S.count.renounce ? S.count.renounce[1] : 0) < 4 + 0.15 * S.all","(S.count.renounce ? S.count.renounce[1] : 0) < 1.5 + 0.06 * S.all")
r("note.push(ok ? Math.round(q.T) : 'no ' + (this.why && this.why.kind)); if (!ok) return null\n    let e = this.excess(q, 0.4); note.push(Math.round(e.T)); e = this.vend(","note.push(ok ? Math.round(q.T) : 'no ' + (this.why && this.why.kind)); if (!ok || q.T > 1.2 * p.T) return null\n    let e = this.excess(q, 0.4); note.push(Math.round(e.T)); if (e.T > 1.12 * p.T) return null; e = this.vend(")
open(p,'w').write(s)
