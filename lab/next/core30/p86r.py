#!/usr/bin/env python3
"""p86r.py <js folder>: the small steps (herd) only before a plan is shown, not as a kind of work of the search"""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('search.js',[(" herd: [4, (p, s) => this.herd(p, s)],",""),("'banks', 'lazy', 'herd', 'bounded',","'banks', 'lazy', 'bounded',")])
print('p86r ok')
