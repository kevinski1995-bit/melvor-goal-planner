# lines.py <cpuprofile> <function> [n]: ticks by line for the self time of a function
import json,sys
d=json.load(open(sys.argv[1])); F=sys.argv[2]; n=int(sys.argv[3]) if len(sys.argv)>3 else 12; L={}
for x in d['nodes']:
    if x['callFrame']['functionName']==F:
        for p in x.get('positionTicks',[]): L[p['line']]=L.get(p['line'],0)+p['ticks']
T=sum(L.values()); print(F,T,'ticks:',', '.join('%d %.1f %%'%(k,100*v/T) for k,v in sorted(L.items(),key=lambda z:-z[1])[:n]))
