import json,sys
d=json.load(open(sys.argv[1])); g=d['plan']['genes']; a,b=int(sys.argv[2]),int(sys.argv[3])
print(len(g),'genes',round(d['plan']['seconds']/3600,2),'h goals',len(d['goals']))
for k in range(a,min(b,len(g))):
    x=g[k]; n=x[8] if len(x)>8 and isinstance(x[8],list) else None
    s=json.dumps(x[:8]).replace('melvorD:','').replace('melvorF:','').replace('melvorTotH:','')
    print(k,('%.2f h at %.1f'%(n[3]/3600,n[4]/3600)) if n else '-',s[:200])
