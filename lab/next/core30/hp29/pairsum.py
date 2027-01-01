"""pairsum.py [<first cmd> <last cmd>]: every pair of skills to 99: the best of all lists in the cloud so far against the sum of the two single plans and the saved pair plan (pj/)"""
import sys,json
a=[int(x) for x in sys.argv[1:]] or [55,104]; sys.path.insert(0,'/tmp/hp29'); sys.argv=['x']
from ratio import rd
L=json.load(open('/tmp/m17/ev/pair99.json'))
S={'Agility':242.3,'Astrology':146.7,'Cooking':152.5,'Crafting':67.0,'Firemaking':114.1,'Fishing':52.5,'Fletching':162.8,'Magic':220.4,'Mining':69.6,'Runecrafting':127.9,'Smithing':93.7,'Thieving':142.3,'Woodcutting':129.8,'Attack':159.2,'Strength':143.2,'Defence':176.4,'Hitpoints':299.2,'Ranged':163.8,'Prayer':180.0,'Slayer':277.3}
best={}
for c in range(a[0],a[1]):
    try: A=rd(str(c))
    except Exception as e: continue
    for i,v in A.items(): best.setdefault(i,[]).append((v,c))
q=[]
for i in sorted(best):
    if i>=216: continue
    n=[g.get('skill','').split(':')[-1] for g in L[i][1]]
    if any(x not in S for x in n): continue
    s=sum(S[x] for x in n); b=min(best[i]); q.append((b[0]/s,i,'+'.join(n),round(s,1),b,round(json.load(open('/tmp/m17/pj/p%d.json'%i))['plan']['seconds']/3600,1)))
if __name__=='__main__':
    for x in q[:19]: print(x[1:], '%.3f'%x[0])
    print('longer than the sum:', [(x[2],x[3],x[4]) for x in sorted(q,reverse=True) if x[0]>1.0][:16])
    print('median share',sorted(x[0] for x in q)[len(q)//2])
