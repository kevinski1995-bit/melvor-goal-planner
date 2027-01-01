#!/usr/bin/env python3
"""ah2s.py <folder>: playx262 outputs: per plan W, A, B (after fit, halves, questions, end), means against W"""
import sys,glob,re,os
R={}
fs=sorted(glob.glob(sys.argv[1]+'/*.txt'),key=lambda f:[int(x) for x in re.findall(r'\d+',os.path.basename(f))])
for f in fs:
    d={}
    for m in re.finditer(r'^(\w+) fit ([\d.]+) (\d+) ([\d.]+) s \| halves ([\d.]+) (\d+) (\d+) ([\d.]+) s \| questions ([\d.]+) ([\d.]+) s \| end ([\d.]+) ([\d.]+) s (\d+)',open(f).read(),re.M): d[m[1]]=[float(m[i]) for i in (2,5,9,11,10,12)]
    n=os.path.basename(f)[:-4]; print(f'{n:9}',' | '.join(f"{k} {d[k][0]:.1f} > {d[k][2]:.1f} ({d[k][4]:.1f} s) > {d[k][3]:.1f} ({d[k][5]:.1f} s)" for k in d) or open(f).read()[:90])
    for k in d:
        if k!='W' and 'W' in d: R.setdefault(k,[]).append((d[k][2]/d['W'][2]-1,d[k][3]/d['W'][3]-1,d[k][4]-d['W'][4]))
for k in R:
    for j,t in ((0,'after questions'),(1,'end')):
        v=[r[j] for r in R[k]]; m=sum(v)/len(v); sd=(sum((x-m)**2 for x in v)/max(1,len(v)-1))**.5/len(v)**.5; print(f"{k} {t}: {len(v)} plans {100*m:+.2f} % ± {100*sd:.2f}, shorter by 1 %: {sum(x<-.01 for x in v)}, longer: {sum(x>.01 for x in v)}; seconds {sum(r[2] for r in R[k])/len(v):+.1f}")
