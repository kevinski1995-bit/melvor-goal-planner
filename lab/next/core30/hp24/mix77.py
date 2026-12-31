"""mix77.py <firsts> <cuts77> <out>: the stored mixtures with truthful ends (playx140) into firsts.json, the notes of the first steps stay"""
import json,os,sys,difflib
F,C,O=sys.argv[1:4]; f=json.load(open(F)); M=[json.loads(m['genes']) for m in f['mixes']]; loose=lambda g:[x[1] if x[0]=='do' else x[0] for x in g]; K=[loose(g) for g in M]
for n in sorted(os.listdir(C)):
    ga=json.load(open(f'/tmp/m17/cuts/{n}'))['plan']['genes']; p=json.load(open(f'{C}/{n}'))['plan']; gb=p['genes']; i=K.index(loose(ga)); assert K.count(loose(ga))==1
    a=[json.dumps(x[:3]) for x in ga]; b=[json.dumps(x[:3]) for x in gb]; out=[None]*len(gb); ch=0
    for t,i0,i1,j0,j1 in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes():
        for j in range(j0,j1):
            z=gb[j]
            if t=='equal':
                y=list(M[i][i0+j-j0]); w=json.dumps(y[:8]).rstrip(']').rstrip(' ",0'); same=json.dumps(y[3:4])==json.dumps(z[3:4])
                if z[0]=='do' and not same:
                    y[3]=z[3]; ch+=1
                    if len(y)<=8: y=z
                elif len(y)<=8: y=z
                out[j]=y
            else: out[j]=z
    f['mixes'][i]['genes']=json.dumps(out,separators=(',',':'),ensure_ascii=False); f['mixes'][i]['secs']=round(p['seconds']); print(n,'mix',i,len(ga),'->',len(gb),'ends changed',ch)
json.dump(f,open(O,'w'),separators=(',',':'),ensure_ascii=False)
