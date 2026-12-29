#!/usr/bin/env python3
"""p60e.py <js dir>: simulate never starts behind the end of the plan (a plan that was cut before the block where a change begins, see ahead: 'reading k of undefined' in drawn)"""
import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
a="from = Math.min(from, pl.uses.length, pl.snap.length - 1); pl.snap.length = from + 1;"; assert s.count(a)==1
s=s.replace(a,"from = Math.min(from, pl.uses.length, pl.snap.length - 1, pl.genes.length); pl.snap.length = from + 1;")
open(f,'w').write(s); print('p60e ok')
