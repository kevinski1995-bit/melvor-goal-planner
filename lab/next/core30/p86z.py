#!/usr/bin/env python3
"""p86z.py <js folder>: Denkfehler 76: a mastery that is still missing at the end of a mended plan was trained itself, however dear that is (Silver Diamond Necklace: 4'400 Diamonds, 37 h), although the pool would pay for it once the quickest action of the skill has filled it"""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('planner.js',[
("if (c.length) { const y = this.pick(c); return [this.do(y[1], ['mxp', y[2].m, y[2].x])] } }",
"""if (c.length) {
        const y = this.pick(c), z = y[2], left = z.x - st.mxp[z.m], L = this.level(z.x), f = left > 0 && this.fill_ && this.fill_[s] && this.fill_[s].find(q => q[1].m !== z.m && q[2].every(r => this.has(st, r))); if (f && y[0] * left > 600 && y[0] * left > 1.5 * f[0] * (left + Math.max(0, -this.above(st, s))) && this.X(L) - this.X(L - 1) <= (Math.max(1, this.brim[s]) - 0.95) * this.cap[s]) return [{ k: 'ord', m: z.m }, this.do(f[1], ['mxp', z.m, z.x])]      // the pool pays for what is dear to train, the quickest action fills it
        return [this.do(y[1], ['mxp', z.m, z.x])]
      } }"""),
])
print('p86z ok')
