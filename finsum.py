#!/usr/bin/env python3
"""finsum.py <folder> <prefix>: a list of random games and games that go on (logic.js): counts, late first plans, and every new calculation after a step that is longer (without chance, * with chance, ! after other things were done)"""
import sys,os,re,collections
d,p=sys.argv[1:3]; n=collections.Counter(); ch={'':[], '*':[], '!':[]}; late=[]; bad=[]; gap=[]; longer=[]
for f in sorted(os.listdir(d)):
    if not f.startswith(p): continue
    key=''
    for l in open(d+'/'+f,errors='replace'):
        if re.match(r'(ROAM|HOPS|GAP88|CMP)',l): key=l.strip()[:40]; n['lines']+=1; continue
        if l.startswith('GAP '): gap.append(key+' '+l.strip()[:150]); continue
        if l.startswith('BAD'):
            (late if 'first plan only' in l else bad).append(key+' '+l.strip()[:70]+' .. '+l.strip()[-150:]); continue
        if re.match(r'g\d+ ',l):
            n['games']+=1
            for h in re.finditer(r'\| ((?:in )?\d+)([*!]*)(?: slots \S+)?: ([\d.]+) -> ([\d.]+)',l):
                k='!' if '!' in h[2] else '*' if '*' in h[2] else ''; a,z=float(h[3]),float(h[4]); ch[k].append(z/a-1 if a else 0)
                if z>a*1.03+0.3: longer.append(f'{key} {h[1]}{h[2]}: {a} -> {z}')
print(dict(n))
for k,v in ch.items():
    if v: print(repr(k),len(v),'mean %.2f %%'%(100*sum(v)/len(v)),'longer (3 %% + 0.3 h) %d'%sum(1 for x in v if x>0.03))
for t,l in (('late',late),('bad',bad),('longer',longer),('gap',gap)):
    print(t,len(l)); [print('  ',x[:260]) for x in l[:40]]
