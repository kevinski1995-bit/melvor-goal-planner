import re,glob,sys
def rd(d):
    o={}
    for f in glob.glob(d+'/rep[0-9]*.txt'):
        for l in open(f):
            m=re.match(r'(\S+) stored (\S+) first (.*)',l)
            if m: o[m[1]]=(float(m[2]),m[3])
    return o
num=lambda x: re.match(r'[\d.]+$',x)
for D in sys.argv[1:]:
    b=rd(D); d=[float(v[1])/v[0]-1 for v in b.values() if num(v[1])]; k={}
    for g,v in b.items():
        if not num(v[1]): k[v[1].split()[0]]=k.get(v[1].split()[0],0)+1
    print(D.split('/')[-1],len(b),'do not play',sum(k.values()),k,'| other time',len(d),'mean %+.3f %%'%(100*sum(d)/max(1,len(d))),'longer .5%%: %d shorter .5%%: %d'%(sum(x>.005 for x in d),sum(x<-.005 for x in d)))
    L=sorted(((float(v[1])/v[0]-1,g) for g,v in b.items() if num(v[1])),reverse=True); print('  longest',[(g,'%.2f%%'%(100*x)) for x,g in L[:6]]); print('  no:',[g for g,v in b.items() if v[1].startswith('no')])
