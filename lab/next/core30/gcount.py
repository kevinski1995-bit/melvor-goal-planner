import json,os,collections,sys
D='/tmp/m17/pl73'; R=[]
for f in os.listdir(D):
    if not f.endswith('.json'): continue
    d=json.load(open(D+'/'+f)); R.append((len(d['genes']),d['seconds']/3600,f[:-5]))
R.sort()
for a,b in ((0,60),(60,120),(120,200),(200,300),(300,450),(450,700),(700,9999)):
    z=[r for r in R if a<=r[0]<b]; h=sorted(r[1] for r in z)
    print(a,b,len(z),'hours min/med/max',[round(h[int(q*(len(h)-1))],1) for q in (0,.1,.5,.9,1)] if h else '', dict(collections.Counter(r[2].split('_')[0] for r in z).most_common(6)))
