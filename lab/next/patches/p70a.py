#!/usr/bin/env python3
"""p70a.py <core folder>: tablets have their next turn as soon as their last one gained more per second than what the search has done SINCE, not more than everything did on average since its start (the big early gains of vend and medley made
tablets wait for 37 s, while the rest only brought 1e-3 a second). Seen with kko's 28 goals, seed 22: 487 h after 200 s with 17 s for tablets; six calls in a row afterwards: 423 h in 25 s"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("(much || S.rest === false) && (S.hot || thrives('tabs'","(much || S.rest === false) && (S.hot || much && S.gait && t - S.gait[1] > 2500 && S.gait[0] > Math.max(2e-4, Math.log(S.gait[2] / Math.min(S.gait[2], was)) / ((t - S.gait[1]) / 1000)) || thrives('tabs'")
r("S.hot = much && Math.log(was / Math.min(was, s)) / d > Math.max(2e-4, g / Math.max(0.1, n)) }","const w = Math.log(was / Math.min(was, s)) / d; S.hot = much && w > Math.max(2e-4, g / Math.max(0.1, n)); S.gait = much ? [w, now(), Math.min(was, s)] : null }      // (gait: gain per second of the last turn, when it ended and with what plan)")
open(f,'w').write(s); print('p70a',f)
