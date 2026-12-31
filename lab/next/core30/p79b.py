#!/usr/bin/env python3
"""p79b (js/planner.js): a fight for things that come several at a time (seeds) goes on until the whole find is there, also when its number is reached. When its food ran out in between, larder cut the block at just that number again and again (900 times, then the repair gave up):
   now the whole block gets the other food"""
import sys
D=sys.argv[1]; n=0
def patch(name,l):
    global n; f=f'{D}/{name}'; s=open(f).read()
    for a,b,*c in l:
        c=c[0] if c else 1; assert s.count(a)==c,(name,s.count(a),a[:90]); s=s.replace(a,b); n+=1
    open(f,'w').write(s)
patch('planner.js',[
 ("if (to > at + 1e-6 && e.sec > 300) { pl.genes.splice(e.k, 1,","if (to > at + 1e-6 && e.sec > 300 && !(u[0] === 'have' && to > u[2] * (1 - 1e-9))) { pl.genes.splice(e.k, 1,"),
])
print(n,'changes')
