#!/usr/bin/env python3
"""lgt.py <dirs> <label+case e.g. crb:r0:404,...>: the course of a run (seconds: hours)"""
import re,sys,glob,collections
want=set(tuple(x.split(':')) for x in sys.argv[2].split(','))
for f in [x for d in sys.argv[1].split(',') for x in glob.glob(d+'/check-*.txt')]:
    buf=collections.defaultdict(list)
    for l in open(f,errors='replace'):
        m=re.match(r'([a-z]{3})([a-z]) s(\d+) \| (.*)',l)
        if not m: continue
        k=(m[1],m[2],int(m[3])); rest=m[4]
        if rest.startswith('STAGES'): buf[k].append(rest)
        g=re.match(r'g(\d+) ',rest)
        if g and ' first' in rest and buf[k]:
            st=buf[k].pop(0)
            if (m[1],m[2]+g[1],m[3]) in want:
                z=re.findall(r'([\d.]+) s (first|better|done) ([\d.]+)',st); out=[]; last=None
                for a,b,c in z:
                    a=float(a); c=float(c)
                    if last is None or c<0.985*last or b=='done': out.append('%.0fs %.0f'%(a,c)); last=c
                print(m[1],m[2]+g[1],m[3],' '.join(out))
