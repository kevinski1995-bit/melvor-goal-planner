# withnotes.py <firsts.json> <folder with <i>.json of playx239> <out>: the stored plans for several goals with the notes what each step trains
import json,sys,os
a,D,o=sys.argv[1:4]; d=json.load(open(a)); n=0; was=0; now=0; bad=[]
for i,m in enumerate(d['mixes']):
    f=f'{D}/{i}.json'; was+=len(m['genes'])
    if os.path.exists(f):
        g=json.load(open(f))['plan']['genes']; old=json.loads(m['genes'])
        def cut(x): 
            x=list(x[:8])
            while len(x)>4 and not x[-1]: x.pop()
            return x
        if len(g)!=len(old) or any(cut(x)!=cut(y) for x,y in zip(g,old)): bad.append(i)
        else: m['genes']=json.dumps(g,separators=(',',':'),ensure_ascii=False); n+=1
    now+=len(m['genes'])
json.dump(d,open(o,'w'),separators=(',',':'),ensure_ascii=False); print(n,'of',len(d['mixes']),'with notes, different:',bad[:10],'bytes',was,'->',now, os.path.getsize(a),'->',os.path.getsize(o))
