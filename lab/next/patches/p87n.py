#!/usr/bin/env python3
"""p87n.py <js/>: Denkfehler 86, mended: `plainly` of arms.js (damage of plain hits) had the name of a method of planner.js (loot that may go). Without a limit for loot it answered `false`, every weapon with a special attack was worth NaN, and fights that could be won counted as lost ("no"). It is called `blows` now."""
import sys,re
J=sys.argv[1]; f=J+'/arms.js'; s=open(f).read(); n=len(re.findall(r'\bplainly\b',s)); assert n==3,n
s=re.sub(r'\bplainly\b','blows',s); open(f,'w').write(s); print('p87n: blows',n)
