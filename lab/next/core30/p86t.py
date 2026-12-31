#!/usr/bin/env python3
"""p86t.py <js folder>: a slot of the bank is missing while small rests of food lie there: a fight before eats them up first (nibble), instead of 11 slots for hours of work"""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('planner.js',[
("const q = this.makeroom(pl); if (q >= 0) return q } this.again_++;","const q = this.makeroom(pl); if (q >= 0) return q } { const q = this.nibble(pl); if (q >= 0) return q } this.again_++;"),
("  /* A plan that was only changed a little lacks a place in the bank somewhere:",
"""  /* Places in the bank are missing, and small rests of food lie there, because a fight always eats what there is most of: fights before eat them up first. Returns the first block that is different, or -1: that is not enough */
  nibble(pl) {
    const g = pl.genes, N = g.length, S = pl.snap, F = this.T.food, H = this.foodHeal; if (this.loot === Infinity || !(S.length > N)) return -1; this.room(pl); const raw = this.raw_, ate = new Map(), meal = j => {      // hitpoints that the food of block j brings
      let h = ate.get(j); if (h === undefined) { h = 0; const z = g[j]; if (z.k === 'do' && z.a !== 'AGI' && !(z.f >= 0) && /combat|thieving/.test(this.act(z.a).kind)) { const a = S[j][1].items, b = S[j + 1][1].items; for (const [i] of F) if (a[i] > b[i] + 1e-9) h += (a[i] - b[i]) * H[i] } ate.set(j, h) } return h }
    for (let k = 0; k < N; k++) {
      let lack = g[k].k === 'do' ? raw[k] - this.give - this.slots(S[k][1]) : 0; if (!(lack > 1e-6)) continue; const x = S[k][1].items, put = new Map(), l = F.filter(([i]) => x[i] >= 0.5 && !this.gItem[i] && this.enough[i] > 0).map(([i]) => [x[i] * H[i], i]).sort((a, b) => a[0] - b[0])
      for (const [, i] of l) { if (!(lack > 1e-6)) break; for (let j = k - 1; j >= 0; j--) { const h = S[j][1].items[i] * H[i]; if (!(S[j + 1][1].items[i] > 0)) break; if (put.has(j) || !(h >= 0.5 * H[i]) || h > meal(j)) continue; put.set(j, i); lack -= Math.min(1, x[i]); break } }
      if (lack > 1e-6) return -1; let from = N; for (const [j, i] of put) { g[j] = { ...g[j], f: i }; if (j < from) from = j } return from
    } return -1
  }
  /* A plan that was only changed a little lacks a place in the bank somewhere:"""),
])
print('p86t ok')
