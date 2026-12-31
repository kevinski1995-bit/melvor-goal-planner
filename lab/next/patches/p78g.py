#!/usr/bin/env python3
"""p78g (js/planner.js): a block whose end is Summoning experience and that may go on without tablets (e = 1) ran into 'no' when the tablets were a few pieces short (numbers of a plan that was read again are rounded):
   without tablets there is no such experience, so it asks for the tablets instead"""
import sys
D=sys.argv[1]; n=0
def patch(name,l):
    global n; f=f'{D}/{name}'; s=open(f).read()
    for a,b,*c in l:
        c=c[0] if c else 1; assert s.count(a)==c,(name,s.count(a),a[:90]); s=s.replace(a,b); n+=1
    open(f,'w').write(s)
patch('planner.js',[
 ("      if (!prog && u[0] !== 'sec' && u[0] !== 'empty' || !(dt >= 0)) { const e = new Short(k, 'no');",
  "      if (!prog && gone !== null && gone.size > 0 && u[0] === 'xp' && u[1] === this.SUM && a.combos[g.c || 0]) { const c = a.combos[g.c || 0], i = (c.tabs || []).map(z => z[0]).find(i => gone.has(i)), r2 = i === undefined ? null : this.rec(st, a, g.c, gear), x = r2 ? (r2.xp2.find(z => z[0] === this.SUM) || [0, 0])[1] : 0; if (x > 0) throw new Short(k, 'item', i, Math.max(1, -this.item(r2, i) * (u[2] - st.xp[this.SUM]) / x * 1.01)) }\n      if (!prog && u[0] !== 'sec' && u[0] !== 'empty' || !(dt >= 0)) { const e = new Short(k, 'no');"),
])
print(n,'changes')
