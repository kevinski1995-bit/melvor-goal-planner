#!/usr/bin/env python3
"""p71d.py <core folder>: (after p71c) combat levels in steps of eight for the fights of estimate() in long plans, 40 states are kept"""
import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("const M = this.wars_ ||= new Map(), lv = this.levels(st).map(l => l < 10 || l > 98 ? l : l - l % 5 + (l < 60 && l % 5 > 2 ? 3 : 0)); let k","const M = this.wars_ ||= new Map(), lv = this.levels(st).map(l => l > 97 ? l : Math.max(1, l < 10 ? l - l % 3 : l - l % 8 + 3)); let k")
r("if (M.size > 24) M.delete(M.keys().next().value); return o }\n  /* mining with","if (M.size > 40) M.delete(M.keys().next().value); return o }\n  /* mining with")
open(f,'w').write(s); print('p71d',f)
