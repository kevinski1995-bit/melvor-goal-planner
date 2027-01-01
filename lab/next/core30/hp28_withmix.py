"""withmix.py <firsts made anew> <firsts with the mixtures> <out>: puts the mixtures (and whatever else only the second one has) into the first one"""
import json,sys,os
a=json.load(open(sys.argv[1])); b=json.load(open(sys.argv[2]))
for k in b:
    if k not in a or k=='mixes': a[k]=b[k]; print('taken over:',k,len(b[k]) if hasattr(b[k],'__len__') else b[k])
json.dump(a,open(sys.argv[3],'w'),separators=(',',':'),ensure_ascii=False); print({k:len(v) if hasattr(v,'__len__') else v for k,v in a.items()},os.path.getsize(sys.argv[3]))
