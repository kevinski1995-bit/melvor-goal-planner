# setat.py <firsts in> <firsts out> [cand.list] [at folder]: writes `at` (147, playx254) into the stored mixtures, found by their steps
import json,sys,os
a,o=sys.argv[1:3]; CL=sys.argv[3] if len(sys.argv)>3 else '/tmp/hp29/cand.list'; AT=sys.argv[4] if len(sys.argv)>4 else '/tmp/hp29/at'; d=json.load(open(a)); norm=lambda g: json.dumps(g,separators=(',',':'),ensure_ascii=False); by={}
core=lambda g: norm([x[:8] if isinstance(x,list) else x for x in g])      # (without the notes)
for l in open(CL):
    n,f,k=l.split(); p=f'{AT}/{n}.json'
    if os.path.exists(p): by[core(json.load(open(f))['plan']['genes'])]=json.load(open(p))['at']
n=0; miss=0
for z in d['mixes']:
    if not all(x[0].startswith(('skill:','all:')) and not x[0].endswith('m') for x in z['for']): continue
    at=by.get(core(json.loads(z['genes'])))
    if at: z['at']=at; n+=1
    else: miss+=1
json.dump(d,open(o,'w'),separators=(',',':'),ensure_ascii=False); print(n,'with at,',miss,'without; bytes',os.path.getsize(a),'->',os.path.getsize(o))
