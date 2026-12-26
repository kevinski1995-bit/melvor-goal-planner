# prefix.py <firsts.json> <folder of plans> <tables.json> [out: goals]: goals whose own plan takes longer than the beginning of another plan that has the same thing on the way
import json,sys,os
F=json.load(open(sys.argv[1])); D=sys.argv[2]; T=json.load(open(sys.argv[3])); l=[]; n=0
for g,G in T['goals'].items():
    p=D+'/'+g+'.json'
    if not os.path.exists(p) or G.get('xp') or G.get('fill') or G.get('gp'): continue
    z=None
    if len(G['items'])==1 and not G['mxp'] and not G.get('own') and G['items'][0][1]<=1: z=F['items'].get(T['items'][G['items'][0][0]])
    elif G.get('own') and len(G['own'])==1 and not G['items'] and not G['mxp']: z=F['own'].get(T['boosts'][G['own'][0]]['key'])
    elif len(G['mxp'])==1 and not G['items'] and not G.get('own'):
        L=50 if abs(G['mxp'][0][1]-101333)<1 else 99 if abs(G['mxp'][0][1]-13034431)<1 else 0; z=(F['mast'].get(T['mids'][G['mxp'][0][0]]) or {}).get(str(L))
    if not z: continue
    n+=1; s=json.load(open(p))['seconds']
    if z[2]<s*0.995-30 and z[0]!=g: l.append((s-z[2],g,s/3600,z[2]/3600,z[0],z[1]))
l.sort(reverse=True); print(n,'goals looked at,',len(l),'where another plan has it earlier, %.1f h in all'%(sum(x[0] for x in l)/3600))
for x in l[:25]: print('%6.2f h %s %.1f -> %.1f from %s step %d'%(x[0]/3600,x[1],x[2],x[3],x[4],x[5]))
if len(sys.argv)>4: open(sys.argv[4],'w').write('\n'.join(x[1] for x in l)+'\n')
