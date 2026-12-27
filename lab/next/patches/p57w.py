#!/usr/bin/env python3
"""p57w.py <js folder>: `betimes` as a job of grind comes late in the first round, not third: in 120 s from the start it cost more than it brought (lg11: 60 +3 %, 80 +1 %, 70 +0.5 %, 99 -0.1 %); every plan that is shown goes through it in groom anyway"""
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("...this.T.step ? ['clearing'] : [], 'betimes', 'assay', 'ripen',","...this.T.step ? ['clearing'] : [], 'assay', 'ripen',")
r("...Object.keys(more).filter(m => m !== 'afresh'), 'tidy', 'sooner',","...Object.keys(more).filter(m => m !== 'afresh'), 'tidy', 'betimes', 'sooner',")
open(p,'w').write(s); print('p57w ok')
