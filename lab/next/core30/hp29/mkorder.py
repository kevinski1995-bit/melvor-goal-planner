# mkorder.py <folder> <cmd> <firsts.json> <out>: by how many hours two plans of a skill each are shorter in the order a|b than in b|a (T.firsts.order)
import sys,json
sys.argv,A=[sys.argv[0]],sys.argv[1:]; sys.path.insert(0,'/tmp/hp29')
import importlib.util
sp=importlib.util.spec_from_file_location('op','/tmp/hp29/ordpairs.py'); m=importlib.util.module_from_spec(sp); sys.argv=['x',A[0],A[1]]; sp.loader.exec_module(m)
O={}
for (a,b),(s,w,v) in sorted(m.R.items()):
    d=round(min(v[1])-min(v[0]))
    if abs(d)>=1: O[f'skill:melvorD:{a}|skill:melvorD:{b}' if d>0 else f'skill:melvorD:{b}|skill:melvorD:{a}']=abs(d)
d=json.load(open(A[2])); d['order']=O; json.dump(d,open(A[3],'w'),separators=(',',':'),ensure_ascii=False); print(len(m.R),'pairs',len(O),'with an order that is better by 1 h or more, mean',round(sum(O.values())/max(1,len(O)),1),'h, bytes',len(json.dumps(O)))
