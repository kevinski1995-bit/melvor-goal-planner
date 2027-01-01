#!/usr/bin/env python3
"""p89a.py <js folder>: Denkfehler 121: tablets that wait for their familiar's first mark look for a later step that finds it (bides, 107). The search for such a step stopped at the first Agility step, although that one only takes its time: 25 min of obstacles stood before 11 h of potions, so another potion was started at once, with rubies and gloves nobody needed (+3.3 h). Agility steps now count as time that passes."""
import sys
p=sys.argv[1]+'/planner.js'; s=open(p).read()
i=s.index('  bides(pl, k, st, f, n) {'); j=s.index('\n  }\n',i); b=s[i:j]
a="if (b === undefined || b >= B.genes.length || z.a === 'AGI') return null; const a = this.act(z.a), s = B.snap[b][1], dur = B.snap[b + 1][0] - B.snap[b][0]; let c = z.c || 0"
assert b.count(a)==1
n="if (b === undefined || b >= B.genes.length) return null; const s = B.snap[b][1], dur = B.snap[b + 1][0] - B.snap[b][0]; if (z.a === 'AGI') { late += dur; pass.push(z); continue } const a = this.act(z.a); let c = z.c || 0"
s=s[:i]+b.replace(a,n)+s[j:]; open(p,'w').write(s); print('p89a ok')
