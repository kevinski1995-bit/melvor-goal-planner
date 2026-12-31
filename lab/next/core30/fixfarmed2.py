#!/usr/bin/env python3
"""fixfarmed2.py <logic*.js ..>: `farmed` counts the crops that stand or are ripe at the cut for later steps by their time, not by the order of the requests (Denkfehler 60): the first ones have the mastery of the start"""
import sys
a="""for (let c = 0; c < k; c++) { const n = a + c; if (n < had) n1.set(i, (n1.get(i) || 0) + 1); else if (pl[2 * c + 1] <= t) { n1.set(i, (n1.get(i) || 0) + 1); st.items[i] += z.Y[n + 1] - z.Y[n]; st.items[z.seed] -= z.B[n + 1] - z.B[n] } else if (pl[2 * c] <= t) { stand(i, pl[2 * c + 1], z.Y[n + 1] - z.Y[n]); st.items[z.seed] -= z.per } } }
"""
b="""for (let c = 0; c < k; c++) { const n = a + c; if (n < had) n1.set(i, (n1.get(i) || 0) + 1); else if (pl[2 * c] <= t) { if (!soon.has(i)) soon.set(i, []); soon.get(i).push(pl[2 * c + 1]) } } }
  for (const [i, l] of soon) { const z = of.get(i); let n = st.fm ? st.fm.n[z.j] : 0; for (const y of l.sort((p, q) => p - q)) { if (y <= t) { n1.set(i, (n1.get(i) || 0) + 1); st.items[i] += z.Y[n + 1] - z.Y[n]; st.items[z.seed] -= z.B[n + 1] - z.B[n] } else { stand(i, y, z.Y[n + 1] - z.Y[n]); st.items[z.seed] -= z.per } n++ } }      // in the order of their time: the first ones have the mastery of the start
"""
c="rows = [], n0 = new Map(), n1 = new Map(), ready = [],"
for f in sys.argv[1:]:
    s=open(f).read(); assert s.count(a)==1 and s.count(c)==1,(f,s.count(a),s.count(c)); s=s.replace(a,b).replace(c,"rows = [], n0 = new Map(), n1 = new Map(), soon = new Map(), ready = [],"); open(f,'w').write(s); print(f,'ok')
