# freshsum.py <folder> <cmd> [v]: lines FRESH of fresh1.sh: the running plan searched on against two new starts
import sys,re,glob,statistics as st
R={}; rest={}
for f in glob.glob(f'{sys.argv[1]}/check-lg34-{sys.argv[2]}-*.txt'):
    for l in open(f,errors='replace'):
        m=re.match(r'FRESH (\S+) cut (\d) (\w+) first ([\d.]+) s \w+ ([\d.]+) .*last ([\d.]+) s (\w+) ([\d.]+)',l)
        if m: R.setdefault((m.group(1),int(m.group(2))),{})[m.group(3)]=(float(m.group(5)),float(m.group(8)))
        m=re.match(r'(\S+) CUT (\d) K (\d+) of (\d+) rest ([\d.]+)',l)
        if m: rest[(m.group(1),int(m.group(2)))]=(float(m.group(5)),int(m.group(4))-int(m.group(3)))
g=[];a=[];b=[];n=0;w=0
for k in sorted(R):
    r=R[k]
    if 'run' not in r or 'new11' not in r: continue
    run=r['run'][1]; new=[r[x][1] for x in ('new11','new12') if x in r]; n+=1; best=min(new); take=min(run,min(new) if min(new)<0.99*run else run); g.append(take/run-1); a.append(new[0]/run-1); w+=new[0]<0.99*run
    b.append((new[0] if new[0]<0.99*run else run)/run-1)
    if len(sys.argv)>3: print(f"{k[0]:18} cut {k[1]} rest {rest.get(k,(0,0))[0]:8.2f} ({rest.get(k,(0,0))[1]} steps) run {run:8.2f} new {' '.join(f'{x:8.2f}' for x in new)}  {100*(best/run-1):+6.1f} %")
if n: print(n,'places; one new start', f"{100*st.mean(a):+.2f} % on average, shorter by 1 % at {w} places, taken only then {100*st.mean(b):+.2f} %, the better of two {100*st.mean(g):+.2f} %")
