#!/usr/bin/env python3
"""gapcases.py <dirs>: per case: runs, best, mean, worst over all labels of these comparisons, sorted by how far the mean is above the best"""
import re,sys,glob,collections
R=collections.defaultdict(list)
for d in sys.argv[1].split(','):
    for f in glob.glob(d+'/check-*.txt'):
        buf=collections.defaultdict(list)
        for l in open(f,errors='replace'):
            m=re.match(r'([a-z]{3})([a-z]) s(\d+) \| (.*)',l)
            if not m: continue
            k=(m[1],m[2],m[3]); rest=m[4]
            if rest.startswith('STAGES'): buf[k].append(rest)
            g=re.match(r'g(\d+) (.*)',rest)
            if g and ' first' in rest and buf[k]:
                st=buf[k].pop(0); z=re.findall(r'([\d.]+) s (first|better|done) ([\d.]+)',st)
                if z: R[m[2]+g[1]].append((float(z[-1][2]),m[1],int(m[3]),float(z[-1][0]),re.sub(r'\d+ (Apple|Cabb|Carr|Cherry|Garum|Lemont|Manta)\S*( \+)?','',g[2])[:60]))
for k,l in sorted(R.items(),key=lambda x:-(sum(z[0] for z in x[1])/len(x[1])/min(z[0] for z in x[1]))): b=min(l); w=max(l); a=sum(z[0] for z in l)/len(l); print(k.ljust(4),str(len(l)).rjust(3),'best %.1f (%s %d) mean %.1f = +%.1f %% worst %.1f (%s %d) after %.0f s |'%(b[0],b[1],b[2],a,100*(a/b[0]-1),w[0],w[1],w[2],b[3]),b[4])
