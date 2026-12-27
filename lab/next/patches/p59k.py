#!/usr/bin/env python3
"""p59k.py <js folder>: Item Alchemy turns a seed into coins, that is a sale as well (kko: seeds are never sold). Such an action asks for something nobody has (requirement 9, as `barred` ways do): it is no source, and a block of an older plan that does it gets another action"""
import sys
d=sys.argv[1]; c=open(d+'/core.js').read()
def rep(s,x,y,n=1):
    assert s.count(x)==n,(s.count(x),x[:100]); return s.replace(x,y)
c=rep(c,"for (let i = 0; i < nI; i++) if (this.grain[i]) T.sell[i] = 0","for (let i = 0; i < nI; i++) if (this.grain[i]) T.sell[i] = 0; for (const a of T.acts) if (/:ItemAlchemy/.test(a.key) && a.inp && a.inp.some(z => this.grain[z[0]]) && !a.reqs.some(q => q[0] === 9)) a.reqs.push([9, 0, 1])      // (coins for a seed are a sale as well)\n   ")
p=open(d+'/planner.js').read(); p=rep(p,"if (t === 5) throw new Short(k, 'total', i, x); throw new Short(k, 'no') }","if (t === 5) throw new Short(k, 'total', i, x); throw Object.assign(new Short(k, 'no'), t === 9 ? { at: st } : null) }      // (at: the block gets another action)")
open(d+'/core.js','w').write(c); open(d+'/planner.js','w').write(p); print('p59k ok')
