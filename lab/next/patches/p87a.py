#!/usr/bin/env python3
"""p87a.py <js folder>: nibble (small rests of food are eaten first) only where a plan that was changed a little is mended: in the search it cost up to a third of the time (Herblore lists 2 to 5 % longer after 40 s); plates does the same for the best plan"""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('planner.js',[("if ((this.nibbled_ = (this.nibbled_ || 0) + 1) <= 8)","if (this.close && (this.nibbled_ = (this.nibbled_ || 0) + 1) <= 8)")])
print('p87a ok')
