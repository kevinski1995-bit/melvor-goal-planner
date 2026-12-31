#!/usr/bin/env python3
"""p78f (js/search.js): `sow` has a time of its own in grind (a try takes 5 to 12 s in a plan of a thousand blocks, the pieces of the search are 3 to 8 s long)"""
import sys
D=sys.argv[1]; n=0
def patch(name,l):
    global n; f=f'{D}/{name}'; s=open(f).read()
    for a,b,*c in l:
        c=c[0] if c else 1; assert s.count(a)==c,(name,s.count(a),a[:90]); s=s.replace(a,b); n+=1
    open(f,'w').write(s)
patch('search.js',[
 ("{ sow: [best.genes.length > 700 ? 40 : 16, (p, s) => this.sow(p, s)] }","{ sow: [3, p => { const due = this.due; this.due = 0; try { return this.sow(p, p.genes.length > 700 ? 26 : 12) } finally { this.due = due } }] }"),
])
print(n,'changes')
