#!/usr/bin/env python3
"""cmpa.py <folder> <cmd old> <cmd new>: the goals of all skills with plots (ev/allfarm.json) after 100 s: first plan (s, h) and the last one, old runs (mx2) against new ones (lg48)"""
import re,glob,sys
d,a,b=sys.argv[1:4]
def get(cmd):
    R={}
    for f in glob.glob(f'{d}/check-*-{cmd}-*.txt'):
        for l in open(f,errors='replace'):
            m=re.search(r'\bg(\d+) (\S+) \| (all \d+)[^|]*\|.*?([\d.]+) s ([\d.]+) h, (\d+) plans, ([\d.]+) h (\d+) steps',l)
            if m and '_fk' in m[2]: R.setdefault(int(m[1]),[]).append((float(m[4]),float(m[5]),float(m[7]),m[2],m[3]))
    return R
A,B=get(a),get(b); mean=lambda l:sum(l)/len(l) if l else 0
for c in sorted(set(A)|set(B)):
    x,y=A.get(c,[]),B.get(c,[]); n=(x or y)[0]
    print(f'a{c:<2} {n[3]:<11} {n[4]+("m" if c>15 else ""):<7} old {len(x)} first {mean([z[0] for z in x]):5.1f} s {mean([z[1] for z in x]):7.0f} h end {mean([z[2] for z in x]):7.1f} (best {min([z[2] for z in x],default=0):.1f}) | new {len(y)} first {mean([z[0] for z in y]):5.1f} s {mean([z[1] for z in y]):7.0f} h end {mean([z[2] for z in y]):7.1f} (best {min([z[2] for z in y],default=0):.1f})')
