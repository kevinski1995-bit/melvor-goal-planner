#!/usr/bin/env python3
"""p86w.py <js folder>: plates (p86u) is a kind of work of the search for a long plan that buys slots"""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('search.js',[
("clearing: [20, p => this.clearing(p)], banks: [8, (p, s) => this.banks(p, s)],","clearing: [20, p => this.clearing(p)], banks: [8, (p, s) => this.banks(p, s)], ...best.genes.some(x => x.k === 'slots') ? { plates: [6, (p, s) => this.plates(p, s)] } : {},"),
("'vista', 'tonics', 'remade', 'banks', 'lazy', 'herd', 'bounded',","'vista', 'tonics', 'remade', 'plates', 'banks', 'lazy', 'herd', 'bounded',"),
])
print('p86w ok')
