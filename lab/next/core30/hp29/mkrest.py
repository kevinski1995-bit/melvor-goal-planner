# mkrest.py list <base firsts> <out list>: polished versions (list 87, /tmp/hp29/b87) of the mixtures that are not for skills alone: "<plan> <notes file>" for notes_dir.sh; mkrest.py put <base> <out firsts>: puts those with notes in their place
import json,glob,os,sys,re
M,base=sys.argv[1:3]; d=json.load(open(base)); F=d['mixes']; skill=lambda z: all(re.match(r'skill:|all:\d+$',x[0]) for x in z['for']); Q={}
for f in glob.glob('/tmp/lg34/check-lg34-87-*.txt'):
    for l in open(f,errors='replace'):
        m=re.match(r'Q /tmp/pq_(\S+)\.json ([\d.]+) -> .*polished, played again ([\d.]+)',l)
        if m: Q[m[1]]=(float(m[2]),float(m[3]))
R=[]
for n,(a,b) in Q.items():
    f='/tmp/hp29/b87/%s.json'%n
    if not os.path.exists(f) or not re.match(r'm\d+$|g28',n): continue
    j=json.load(open(f)); k=[i for i,z in enumerate(F) if not skill(z) and len(z['for'])==len(j['goals']) and abs(z['secs']/3600-a)<0.006]
    if len(k)==1 and b<a-max(0.05,0.0003*a): R.append((k[0],n,f,a,b))
    elif not k and any(g['t'] not in('level','all') for g in j['goals']): print('no place for',n,a)
R.sort()
if M=='list': open(sys.argv[3],'w').write(''.join('%s /tmp/hp29/nt/r_%s.json\n'%(f,n) for k,n,f,a,b in R)); print(len(Q),'polished,',len(R),'of the others shorter:',' '.join('%s %.2f>%.2f'%(n,a,b) for k,n,f,a,b in R))
else:
    norm=lambda g: json.dumps(g,separators=(',',':'),ensure_ascii=False); c=0
    for k,n,f,a,b in R:
        o='/tmp/hp29/nt/r_%s.json'%n
        if not os.path.exists(o): print('no notes',n); continue
        h=json.load(open(o)); s=json.load(open(f))['plan']['seconds']; F[k]={**F[k],'genes':norm(h['plan']['genes']),'secs':s}; c+=1
    json.dump(d,open(sys.argv[3],'w'),separators=(',',':'),ensure_ascii=False); print(c,'put in')
