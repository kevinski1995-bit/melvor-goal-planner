#!/usr/bin/env python3
"""p85f.py <js folder>: Denkfehler 62. A fight that goes on with one of its two familiars (Denkfehler 54) still named both when there were tablets of only one of them at its start: naming none of them would have changed its time, so
the honest list kept them both, and the mod does not start a step whose tablets nobody has. Now: the fight names those that are there."""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('search.js',[
("if (v.fam.length && v.fam.some(f => !(st.items[T.cfam[f].i] > 1e-9))) c = this.vary(v, { fam: [] }) }",
 "if (v.fam.length && v.fam.some(f => !(st.items[T.cfam[f].i] > 1e-9))) c = this.vary(v, { fam: v.fam.filter(f => st.items[T.cfam[f].i] > 1e-9) }) }"),
])
