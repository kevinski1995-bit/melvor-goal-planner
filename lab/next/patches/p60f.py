#!/usr/bin/env python3
"""p60f.py <js dir>: slots for a full bank cost at most 3 % of the plan (it was 4 %), those behind the fifth free one at most half an hour each; where the next part is too dear, half of it is tried"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
rep("[Math.ceil(LOW - bare), 3600], [Math.ceil(this.cushion - bare), 5400]]","[Math.ceil(LOW - bare), 3600], [Math.ceil(this.cushion - bare), 1800]]")
rep("const most = Math.min(0.04 * T0, dues + each * m + 0.004 * T0) - (p.T - T0)","const most = Math.min(0.03 * T0, dues + each * m + 0.004 * T0) - (p.T - T0)")
rep("if (!b) { if (Date.now() >= end) { stat.open = true; break } continue } dues += each * m;","if (!b) { if (Date.now() >= end) { stat.open = true; break } if (m > 1 && this.slots(st) - full(k) < LOW) rush.unshift([st.bank + (m >> 1), each]); continue } dues += each * m;")
open(f,'w').write(s); print('p60f ok')
