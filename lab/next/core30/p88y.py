#!/usr/bin/env python3
"""p88y.py <js folder>: Denkfehler 119: tablets whose familiar lacks its first mark wait for a later step that trains its skill and finds the mark on the way (bides, 107). That step kept its own tablets, also where they are the very ones that cannot be made without the mark: Regeneration Potion with Bear to find the first mark of Bear. Tablets, then a potion of level 75, then its bars and ore: 17 h more for a mark that the same potion without Bear finds in minutes. Now the step looks for the mark without them"""
import sys
p=sys.argv[1]+'/planner.js'; s=open(p).read()
i=s.index('  bides(pl, k, st, f, n) {'); j=s.index('\n  }\n',i); b=s[i:j]
a="asks = (a, c) => ((a.kind === 'combat' ? this.vars[c] : a.combos[c]) || a).reqs.some(q => q[0] === 3 && q[1] === f && q[2] > st.marks[f]), pass = []"
assert b.count(a)==1
n="asks = (a, c) => ((a.kind === 'combat' ? this.vars[c] : a.combos[c]) || a).reqs.some(q => q[0] === 3 && q[1] === f && q[2] > st.marks[f]) || (a.kind === 'combat' ? this.vars[c].fam.some(q => this.T.cfam[q].i === y.u[1]) : a.combos && a.combos[c] && (a.combos[c].tabs || NONE_).some(q => q[0] === y.u[1])), pass = []"
s=s[:i]+b.replace(a,n)+s[j:]; open(p,'w').write(s); print('p88y ok')
