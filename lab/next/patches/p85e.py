#!/usr/bin/env python3
"""p85e.py <js folder>: Denkfehler 61. A block before made some of what is missing, so it was simply told to make more, and only its own time was compared with the quickest other way: what it uses up was free. The last Pig tablets
of 'Summoning 99 + Agility 99' (240, for 40 min of fishing) came from a small block that turns left-over Cave Fish into them: 20 Cave Fish more meant 12 h of Cooking training, with any other fish they take a quarter of an hour.
Now: material that is missing for it counts with what it takes to get (with the training for it)."""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('planner.js',[
("    const c = Math.min(3e4, this.berth || 0), y = c > 1 && w > 0 && w < 1e12 && x.a !== 'AGI' ? w + c * this.crowds(st, this.act(x.a), w) : w; return y > 900 && y > 300 + 1.5 * this.now(st, i, n)\n  }\n",
"""    const c = Math.min(3e4, this.berth || 0), y = (c > 1 && w > 0 && w < 1e12 && x.a !== 'AGI' ? w + c * this.crowds(st, this.act(x.a), w) : w) + this.wanting_(pl, p, st, i, n); return y > 900 && y > 300 + 1.5 * this.now(st, i, n)
  }
  /* seconds for the material that block p lacks for n more of item i: what is left of it in between is there, the rest has to be got, with the training that this takes */
  wanting_(pl, p, st, i, n) {
    const x = pl.genes[p], a = x.k === 'do' && x.a !== 'AGI' ? this.act(x.a) : null; if (!a || a.kind === 'combat' || a.kind === 'course') return 0; const r = this.rec(st, a, x.c || 0, NOGEAR), v = r ? this.item(r, i) : 0; if (!(v > 0)) return 0; let t = 0
    for (const z of r.neg) { const j = r.it[z]; if (j === i || j === this.T.coins) continue; let q = -r.iq[z] * n / v, f = q; for (let m = p + 1; m < pl.snap.length && f > 0; m++) f = Math.min(f, pl.snap[m][1].items[j]); q -= Math.max(0, f); if (q > 1e-6 && q * Math.min(BIG, this.unit(j)) > 600) t += this.now(st, j, q) } return t
  }
"""),
])
