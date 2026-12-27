import json,os,sys
a,b=sys.argv[1:3]; L=[]
for f in os.listdir(b):
    if not f.endswith('.json') or not os.path.exists(a+'/'+f): continue
    x=open(a+'/'+f).read(); y=open(b+'/'+f).read()
    if x==y: continue
    x=json.loads(x); y=json.loads(y); L.append((y['seconds']/3600-x['seconds']/3600,f,x['seconds']/3600,y['seconds']/3600,len(x['genes']),len(y['genes'])))
L.sort(); print(len(L),'changed; longer:',sum(1 for z in L if z[0]>0.001))
for z in L[-25:]: print('%8.2f %-46s %9.2f -> %9.2f  genes %d -> %d'%z)
