# onsum.py <folder> <cmd> <dist a> <dist b> [v]: lines ONRUN of fresh3.sh, the same running plan with two workers, length after so many seconds
import sys,re,glob,statistics as st
R={}
for f in glob.glob(f'{sys.argv[1]}/check-lg34-{sys.argv[2]}-*.txt')+([sys.argv[1]] if sys.argv[2]=='-' else []):
    for l in open(f,errors='replace'):
        m=re.match(r'ONRUN (\S+) (\S+) first ([\d.]+) (.*?)end ([\d.]+) \|(.*)',l)
        if m: R.setdefault(m.group(1),{})[m.group(2)]=(float(m.group(3)),{int(a):float(b) for a,b in re.findall(r'(\d+)s ([\d.]+)',m.group(4))},float(m.group(5)),m.group(6))
a,b=sys.argv[3:5]; d={}; n=0; taken=0
for k in sorted(R):
    r=R[k]
    if a not in r or b not in r: continue
    n+=1; t=set(r[a][1])&set(r[b][1])
    for x in t: d.setdefault(x,[]).append(r[b][1][x]/r[a][1][x]-1)
    d.setdefault('end',[]).append(r[b][2]/r[a][2]-1); ag=re.findall(r'AGAIN ([\d.]+) s (\d+) ([\d.]+|NaN) against ([\d.]+)',r[b][3]); won=[z for z in ag if z[2]!='NaN' and float(z[2])<0.99*float(z[3])]; taken+=bool(won)
    if len(sys.argv)>5: print(f"{k:18} first {r[a][0]:8.2f} end {r[a][2]:8.2f} -> {r[b][2]:8.2f} {100*(r[b][2]/r[a][2]-1):+6.1f} %  starts {len(ag)} taken {len(won)}")
for x in sorted((z for z in d if z!='end'))+['end']:
    if x in d: print(x, len(d[x]), f"{100*st.mean(d[x]):+.2f} % ± {100*st.stdev(d[x])/len(d[x])**.5*1.96 if len(d[x])>1 else 0:.2f}", 'shorter by 1 %:',sum(z<-0.01 for z in d[x]),'longer:',sum(z>0.01 for z in d[x]))
print(n,'lists, a new start taken in',taken)
