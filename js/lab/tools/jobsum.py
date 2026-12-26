import sys,re,glob
D={}
for a in sys.argv[1:]:
    for f in glob.glob(a):
        for l in open(f):
            p=l.split(' | ')
            if len(p)<4: continue
            for j in p[3].split(', '):
                m=re.match(r'^(\w+) ([\d.]+)s ([\d.]+)',j.strip())
                if m: d=D.setdefault(m[1],[0,0,0]); d[0]+=1; d[1]+=float(m[2]); d[2]+=float(m[3])
for k,d in sorted(D.items(),key=lambda z:-z[1][2]/max(1,z[1][1])): print(f'{k:8s} {d[0]:3d} runs {d[1]:6.0f} s {d[2]:7.1f} % {d[2]/max(1,d[1]):6.2f} %/s')
