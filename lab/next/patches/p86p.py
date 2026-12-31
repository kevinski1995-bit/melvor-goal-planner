#!/usr/bin/env python3
"""p86p.py <js folder>: Denkfehler 72, second part: an easy block (e) that ends with the goal chose what it uses by the experience of its own skill alone: from its start it left the Octopus in the bank and earned only half of the Summoning experience that the goal lacked.
Now the variant counts by the time until the goal has what the block was made for"""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('planner.js',[
("    let b = 0, v = -1; for (const n of l) { const z = a.combos[n]; if (!this.supplies(a, n).every(i => !gone.has(i) && st.items[i] > 1e-9) || !z.reqs.every(q => this.has(st, q))) continue; const r = this.rec(st, a, n, NOGEAR), w = r ? this.worth(a, r, u) : 0; if (w > v * (1 + 1e-9)) { v = w; b = n } } return b",
 "    const full = u[0] === 'goal' && !this.earns(u) ? this.rec(st, a, c, NOGEAR) : null, by = r => { const w = this.worth(a, r, u); if (!full) return w; const f = this.slowed(st, a, full, r, u); return f > 0 ? 1 / f + 1e-9 * w : 1e-9 * w }      // (a block that ends with the goal: what makes the goal wait least)\n    let b = 0, v = -1; for (const n of l) { const z = a.combos[n]; if (!this.supplies(a, n).every(i => !gone.has(i) && st.items[i] > 1e-9) || !z.reqs.every(q => this.has(st, q))) continue; const r = this.rec(st, a, n, NOGEAR), w = r ? by(r) : 0; if (w > v * (1 + 1e-9)) { v = w; b = n } } return b"),
])
print('p86p ok')
