#!/usr/bin/env python3
"""p55g.py <js dir>: a thief who steals for GP eats the food in stock only when there is no other food left. With p55e.py it ate the best food of the stock at once (the seahorses that a later fight needed instead of the pies made for this
step): one in fifteen of the shipped plans did not play as it was, and the first plan for all skills at 99 came 17 s later"""
import sys
d = sys.argv[1].rstrip('/')
def patch(f, l):
    s = open(f).read()
    for a, b in l:
        c = s.count(a); assert c == 1, (f, c, a[:90]); s = s.replace(a, b)
    open(f, 'w').write(s)
patch(d + '/planner.js', [
 ("  /* food in stock that a thief may eat, also when the step is for GP: it is there to be eaten, and it is not sold. Not what the step itself makes or uses */",
  "  /* food in stock that a thief may eat, also when the step is for GP: it is there to be eaten, and it is not sold. Not what the step itself makes or uses. It comes after all other food (cellar) */"),
 ("  seen(st, g = null) { const s = this.copy(st); this.hide(s, false, g);", """  cellar(st) { const L = this.cellar_; this.cellar_ = null; if (!L || L[0] !== st) return false; let any = false; for (const i of L[2]) if (L[1][i] > 0) { st.items[i] += L[1][i]; L[1][i] = 0; any = any || st.items[i] >= 0.5 } return any }
  seen(st, g = null) { const s = this.copy(st); this.hide(s, false, g, true);"""),
 ("  hide(s, end = false, g = null) { const eats = g && this.mayeat(g), o =", "  hide(s, end = false, g = null, open = false) { const eats = g && this.mayeat(g), o ="),
 ("&& !(eats && eats.has(i))) {", "&& !(open && eats && eats.has(i))) {"),
 ("if (q > 1e-9) { o[i] += q; s.items[i] -= q } } return o }", "if (q > 1e-9) { o[i] += q; s.items[i] -= q } } this.cellar_ = eats && !open ? [s, o, eats] : null; return o }"),
 ("try { t = this.perform(st, t, g, k, limit, out) } finally { this.lent.fill(0) } for (let i = 0; i < N; i++) if (o[i]) it[i] += o[i];", "try { t = this.perform(st, t, g, k, limit, out) } finally { this.lent.fill(0); this.cellar_ = null } for (let i = 0; i < N; i++) if (o[i]) it[i] += o[i];"),
 ("if (r.need > 0 && r.fi < 0) this.hungry(st, a, r, k, u, sec) }", "if (r.need > 0 && r.fi < 0) { if (this.cellar_ && this.cellar(st)) continue; this.hungry(st, a, r, k, u, sec) } }"),
])
