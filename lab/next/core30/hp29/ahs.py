#!/usr/bin/env python3
"""ahs.py <folder of playx261 outputs>: per plan whole against ahead: after the fit, the questions, excess, omit"""
import sys,glob,re,os
R=[]
for f in sorted(glob.glob(sys.argv[1]+'/*.txt'),key=lambda f:[int(x) for x in re.findall(r'\d+',os.path.basename(f))]):
    s=open(f).read(); d={}
    for m in re.finditer(r'^(whole|ahead|from|both) genes (\d+) fit ([\d.]+) h (\d+) genes ([\d.]+) s; odd ([\d.]+) h; questions ([\d.]+) h ([\d.]+) s; excess ([\d.]+) ; omit ([\d.]+) h ([\d.]+) s (\d+)',s,re.M): d[m[1]]=[float(m[i]) for i in (3,7,9,10,5,8,11,12)]
    st=re.search(r'^STEPS (\d+) behind (\d+) ([\d.]+) h, ahead (\d+) ([\d.]+)',s,re.M); n=os.path.basename(f)[:-4]
    print(f"{n:10} {'behind '+st[2]+' steps '+st[3]+' h, ahead '+st[5]+' h' if st else '-':44}",' | '.join(k+' '+' '.join(f'{x:.1f}' for x in d[k][:4])+f' ({d[k][4]+d[k][5]:.1f} s)' for k in d) or s.strip()[:80])
    if 'whole' in d and 'ahead' in d: R.append((d['ahead'][1]/d['whole'][1]-1,d['ahead'][3]/d['whole'][3]-1,n))
if R:
    for j,t in ((0,'after the questions'),(1,'after omit')):
        v=[r[j] for r in R]; m=sum(v)/len(v); sd=(sum((x-m)**2 for x in v)/max(1,len(v)-1))**.5/len(v)**.5; print(f"{t}: {len(v)} plans, mean {100*m:+.2f} % ± {100*sd:.2f}, shorter by 1 %: {sum(x<-.01 for x in v)}, longer: {sum(x>.01 for x in v)}")
