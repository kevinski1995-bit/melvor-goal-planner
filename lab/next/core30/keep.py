# keep.py <new firsts> <old firsts> <out>: the lists that both files know with the same plans keep the order of the old file (the worker only tries the first four of the same rank)
import json,sys
N=json.load(open(sys.argv[1])); O=json.load(open(sys.argv[2])); k=lambda y: json.dumps(sorted(map(str,y['for'])))+str(y.get('farm'))
pos={}
for i,y in enumerate(O['mixes']): pos.setdefault(k(y),{})[y['genes']]=i
out=[]; done=set(); moved=0
for y in N['mixes']:
    q=k(y)
    if q in done: continue
    done.add(q); g=[z for z in N['mixes'] if k(z)==q]; p=pos.get(q,{})
    h=sorted(g,key=lambda z:(0,p[z['genes']]) if z['genes'] in p else (1,z['secs'])); moved+=[z['genes'] for z in g]!=[z['genes'] for z in h]; out+=h
assert len(out)==len(N['mixes']); N['mixes']=out; json.dump(N,open(sys.argv[3],'w'),separators=(',',':')); print(len(out),'plans',len(done),'lists, order changed for',moved)
