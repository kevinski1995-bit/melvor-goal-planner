# jobs.py <glob> <method>: seconds and gain (percent of the plan) of every job of strive
import sys,re,glob,collections,math
J=collections.defaultdict(lambda:[0,0,0]); n=0
for f in glob.glob(sys.argv[1]):
    for l in open(f):
        z=re.match(r'^(\w+) (\d+) (\w+) \| ([\d.: ]+) \| \d+ \| (.*?) \| top',l)
        if not z or z[3]!=sys.argv[2]: continue
        n+=1; T=float(z[4].split()[-1].split(':')[1])
        for y in z[5].split(', '):
            m=re.match(r'^\s*(\w+) (\d+)s ([\d.]+)',y)
            if m: e=J[m[1]]; e[0]+=float(m[2]); e[1]+=float(m[3])/T*100; e[2]+=float(m[3])>0.0005*T
print(n,'runs')
for k,(s,g,c) in sorted(J.items(),key=lambda x:-x[1][1]): print(f'{k:8s} {s/n:6.1f} s  gain {g/n:6.2f} %  per s {g/max(1,s):.3f}  in {c} runs')
