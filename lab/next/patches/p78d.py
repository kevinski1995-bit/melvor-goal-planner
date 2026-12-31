#!/usr/bin/env python3
"""p78d (js/planner.js): a potion of a lower tier only where enough of it can be made before the mastery gives the next one: a repair went to and fro between the two (Headless Arrows with Fletching Potion I and II) until it gave up. With herbs that cost time this comes up often"""
import sys
D=sys.argv[1]; n=0
def patch(name,l):
    global n; f=f'{D}/{name}'; s=open(f).read()
    for a,b,*c in l:
        c=c[0] if c else 1; assert s.count(a)==c,(name,s.count(a),a[:90]); s=s.replace(a,b); n+=1
    open(f,'w').write(s)
patch('planner.js',[
 ("    const c = l.find(n => n >= 0); if (c === undefined) return -1; const r = fight ?","    if (l[0] >= 0) { const b = this.tier(st, this.brews.get(i)[0]), q = T.tiers[b.key].map(n => T.acts[n].reqs.find(q => q[0] === 1 && q[1] === b.m && !this.has(st, q))).find(q => q), r = q && this.at(this.ctx(st, b, 0, []), st); if (r && st.items[low] + this.left(st, b, r, ['mxp', b.m, q[2]], 0) * this.item(r, low) < amt) l[0] = -1 }      // not enough of it before the next tier\n    const c = l.find(n => n >= 0); if (c === undefined) return -1; const r = fight ?"),
])
print(n,'changes')
