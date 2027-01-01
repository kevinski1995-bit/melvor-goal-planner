#!/usr/bin/env python3
"""sumtag.py <folder> <cmd,cmd..> [<tag to compare with>]: lines "CMP58 <case> <i> <seed> <tag>" followed by a STAGES line: per list the last value per tag (mean of the seeds both have), mean ratio to the first tag"""
import sys,glob,re,collections,math
F,C=sys.argv[1:3]; base=sys.argv[3] if len(sys.argv)>3 else None
R=collections.defaultdict(dict); first=collections.defaultdict(dict)
for c in C.split(','):
    for f in glob.glob(f'{F}/check-*-{c}-*.txt'):
        t=None
        for l in open(f,errors='replace'):
            if l.startswith('CMP58'): t=l.split()[1:]
            elif l.startswith('STAGES') and t:
                z=re.findall(r'([\d.]+) s (\w+) ([\d.]+)',l)
                if z: R[(t[0],int(t[1]))][(t[3] if len(t)>3 else '',int(t[2]))]=float(z[-1][2]); first[(t[0],int(t[1]))][(t[3] if len(t)>3 else '',int(t[2]))]=float(z[0][2])
                t=None
tags=sorted({k[0] for v in R.values() for k in v}); base=base or tags[0]
S='Agility Astrology Cooking Crafting Firemaking Fishing Fletching Magic Mining Runecrafting Smithing Thieving Woodcutting Attack Strength Defence Hitpoints Ranged Prayer Slayer Herblore Summoning'.split()
print('list'.ljust(16),' '.join(t.rjust(8)+' n' for t in tags)); tot={t:[] for t in tags}
for k in sorted(R):
    v=R[k]; line=[]
    for t in tags:
        a=[v[(t,s)] for (u,s) in v if u==t]
        line.append((f'{sum(a)/len(a):8.2f} {len(a)}' if a else '       -  '))
        both=[s for (u,s) in v if u==t and (base,s) in v]
        if both and t!=base: tot[t].append(math.log(sum(v[(t,s)] for s in both)/sum(v[(base,s)] for s in both)))
    n=S[k[1]] if k[0]=='one99' else f'{k[0]} {k[1]}'
    print(n.ljust(16),' '.join(line))
for t in tags:
    a=tot[t]
    if a: m=sum(a)/len(a); sd=(sum((x-m)**2 for x in a)/max(1,len(a)-1))**.5/len(a)**.5; print(t,'against',base,f'{100*m:+.2f} % ± {100*sd:.2f}  lists {len(a)}  shorter by 1 %: {sum(x<-.01 for x in a)}  longer by 1 %: {sum(x>.01 for x in a)}')
