"""addold.py <folder of mixst.sh> [<firsts in> <firsts out>]: the stored plans for several goals fitted to other states (premx.js): where an old plan (cuts/) fits clearly better than all the new ones of its list it is put in again, behind them"""
import json,sys,os,re,collections
sys.argv+=['']*3; D,F,G=sys.argv[1:4]; R=collections.defaultdict(dict); bad=[]
for f in sorted(os.listdir(D)):
    if not f.endswith('.txt'): continue
    n,s=f[:-4].split('@')
    for l in open(f'{D}/{f}'):
        m=re.match(r'\[CAND\] (new|old):(\S+) (\S+)',l)
        if m: R[n].setdefault(s,{})[(m[1],m[2])]=float(m[3]) if re.match(r'[\d.]+$',m[3]) else 9e9
        if m and not re.match(r'[\d.]+$',m[3]): bad.append((f,l.strip()[:80]))
add=collections.OrderedDict(); T=[0,0,0,0]
for n,S in R.items():
    for s,c in S.items():
        new=min([v for k,v in c.items() if k[0]=='new'] or [9e9]); old=min([(v,k[1]) for k,v in c.items() if k[0]=='old'] or [(9e9,'')])
        if new<9e8 and old[0]<9e8: T[0]+=1; T[1]+=new; T[2]+=old[0]; T[3]+=min(new,old[0])
        if old[0]<0.99*new-0.5: add.setdefault(old[1],[]).append((s,round(new,1),round(old[0],1)))
print('not fitted:',bad); print('%d cases: new %.0f h, old %.0f h, the better of both %.0f h'%tuple(T)); print(len(add),'old plans fit better somewhere:')
for n,l in add.items(): print(' ',n,l)
if F and G:
    E=json.load(open('/tmp/m17/dist_332/tables.json'))['xpt']
    def key(g): return {'item':lambda:[g['item'],g['qty']],'level':lambda:['skill:'+g['skill'],E[g['level']-1]],'pool':lambda:['pool:'+g['skill'],g['xp']],'all':lambda:['all:'+str(g['level'])+('m' if g.get('mastery') else ''),1],'dungeon':lambda:['dungeon:'+g['dungeon'],g['qty']]}[g['t']]()
    q=json.load(open(F)); n0=len(q['mixes'])
    for n in add:
        d=json.load(open(f'/tmp/m17/cuts/{n}.json')); q['mixes'].append({'for':[key(g) for g in d['goals']],'genes':json.dumps(d['plan']['genes'],separators=(',',':')),'secs':d['plan']['seconds'],'farm':1})
    json.dump(q,open(G,'w'),separators=(',',':')); print(n0,'->',len(q['mixes']),'plans,',os.path.getsize(F),'->',os.path.getsize(G),'bytes')
