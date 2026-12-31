#!/usr/bin/env python3
"""p74c.py <core folder>: (after p74b) lengthy asked for more than 150 genes: a plan for the Firemaking pool and Summoning 99 has 137, of 362 h, and was never set up anew (premature, cleft, amends): 36 % of it stayed plain training. LEAST= genes"""
import sys,os
f=sys.argv[1]+'/search.js'; s=open(f).read(); n=os.environ.get('LEAST','60')
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("lengthy(p) { return p.T > 360000 && p.genes.length > 150 }","lengthy(p) { return p.T > 360000 && p.genes.length > %s }"%n)
open(f,'w').write(s); print('p74c',f)
