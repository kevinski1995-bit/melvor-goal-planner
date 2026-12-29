#!/usr/bin/env python3
"""p60d.py <js dir>: steps that run for a time for Summoning (['sec', h, seconds, 'xp', Summoning]) count as steps for Summoning in `harness` as well: they go when the last one is put behind the steps that wear tablets"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
rep("mine = x => x.k === 'do' && x.u[0] === 'xp' && x.u[1] === SM, spent = q","timed = x => x.k === 'do' && x.a !== 'AGI' && x.u[0] === 'sec' && x.u[3] === 'xp' && x.u[4] === SM && this.act(x.a).skill !== SM, mine = x => x.k === 'do' && x.u[0] === 'xp' && x.u[1] === SM || timed(x), spent = q")
rep("const top = this.gXp[SM], k = top > 0 ? p.genes.findIndex(x => mine(x) && x.u[2] >= top - 1) : -1;","const top = this.gXp[SM], k = top > 0 ? p.genes.findIndex(x => mine(x) && !timed(x) && x.u[2] >= top - 1) : -1;")
open(f,'w').write(s); print('p60d ok')
