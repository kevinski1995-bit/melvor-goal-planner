#!/usr/bin/env python3
"""p75b.py <core folder>: (after p75a) steps that train Summoning with tablets get better tablets like every other step (Denkfehler 14). harness left them alone, since what trains Summoning on purpose is what it wants to replace. Since steps that
only ran for a time got an aim (avow), most of them end with experience in Summoning: from then on nothing put Mole + Octopus in the place of a lone Octopus there (Summoning 80: 53.9 h instead of 51.2 h). Only making tablets stays left out"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("if (x.k !== 'do' || x.a === 'AGI' || mine(x) || this.outlay(p, k) < least) return; const a = this.act(x.a), M = no.get(x) || new Map()","if (x.k !== 'do' || x.a === 'AGI' || mine(x) && this.act(x.a).skill === SM || this.outlay(p, k) < least) return; const a = this.act(x.a), M = no.get(x) || new Map()")
r("return x.k === 'do' && x.a !== 'AGI' && !mine(x) && !past.has(x) && this.outlay(p, k) >= least","return x.k === 'do' && x.a !== 'AGI' && !(mine(x) && this.act(x.a).skill === SM) && !past.has(x) && this.outlay(p, k) >= least")
open(f,'w').write(s); print('p75b',f)
