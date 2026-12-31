#!/usr/bin/env python3
"""lgv.py <dirs> <cases like r0,f0>: end (and first plan) of every run, one row per case and seed, one column per label"""
import re,sys,glob,collections
R={}
for f in [x for d in sys.argv[1].split(',') for x in glob.glob(d+'/check-*.txt')]:
    buf=collections.defaultdict(list)
    for l in open(f,errors='replace'):
        m=re.match(r'([a-z]{3})([a-z]) s(\d+) \| (.*)',l)
        if not m: continue
        k=(m[1],m[2],int(m[3])); rest=m[4]
        if rest.startswith('STAGES'): buf[k].append(rest)
        g=re.match(r'g(\d+) ',rest)
        if g and ' first' in rest and buf[k]:
            st=buf[k].pop(0); z=re.findall(r'([\d.]+) s (first|better|done) ([\d.]+)',st)
            if z: R[(m[2]+g[1],k[2],m[1])]=(float(z[0][2]),float(z[-1][2]),[(float(a),float(c)) for a,b,c in z])
want=sys.argv[2].split(','); labs=sorted({k[2] for k in R})
for c in want:
    seeds=sorted({k[1] for k in R if k[0]==c}); print(c,'      '+'  '.join('%12s'%x for x in labs))
    for s in seeds: print('  ',s,'  '.join('%12s'%('%.1f>%.1f'%R[(c,s,x)][:2] if (c,s,x) in R else '-') for x in labs))
    for x in labs:
        v=sorted(R[(c,s,x)][1] for s in seeds if (c,s,x) in R)
        if v: print('   ',x,len(v),'mean %.1f median %.1f min %.1f max %.1f'%(sum(v)/len(v),v[len(v)//2] if len(v)%2 else (v[len(v)//2-1]+v[len(v)//2])/2,v[0],v[-1]))
