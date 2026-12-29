# mistcmp.py: best result of each goal of the polish round (status files) against the plan that lies in gpn/runs/plans
import glob,re,json
B={}
for f in glob.glob('/tmp/m17/st17/check-pol17-4-*.txt'):
    for l in open(f,errors='replace'):
        m=re.search(r'\d\d:\d\d:\d\d (\w+) ([\d.]+) -> ([\d.]+) h, \d+ blocks',l)
        if m: B[m[1]]=min(B.get(m[1],(9e9,0))[0],float(m[3])),float(m[2])
late=[]; a=b=0
for g,(x,y) in sorted(B.items()):
    s=json.load(open(f'/home/user/gpn/runs/plans/{g}.json'))['seconds']/3600; a+=y; b+=s
    if s>x+0.02: late.append((g,x,round(s,2)))
print(len(B),'goals, before %.1f, now in the folder %.1f h; not taken yet: %d'%(a,b,len(late)),late[:12])
