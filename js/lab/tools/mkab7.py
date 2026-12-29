# mkab7.py <out.q> <n games> <js folder> <secs> <dist,..>: random games with combat skills or dungeons among the goals, quick.js with each dist (blocks of 360 lines)
import glob,re,sys,random
out,N,js,secs,D=sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4],sys.argv[5].split(',')
G={}
for f in glob.glob('/tmp/m17/st17/check-pol17-5-*.txt')+glob.glob('/tmp/m17/st18/check-rel17-2-*.txt'):
    for l in open(f,errors='replace'):
        m=re.match(r'g(\d+) (.*?) \| (.*?) \| first .*?plans?, ([\d.]+) h (\d+) steps',l)
        if m and re.search(r'(Attack|Strength|Defence|Hitpoints|Ranged|Magic|Prayer|Slayer) \d|Dungeon|Stronghold|Darkness|Volcanic|Dragons_Den|Crypt|Caves|all \d',m[3]) and 'Into_the_Mist' not in m[3] and 20<float(m[4])<417 and int(m[5])<=300: G[int(m[1])]=(float(m[4]),int(m[5]),m[3])
g=sorted(G); random.seed(7); random.shuffle(g); g=sorted(g[:N]); L=[]
for d in D:
    for i in range(360): L.append(f'ONLY={g[i]} node --max-old-space-size=2400 quick.js /tmp/m17/{d}/ /tmp/m17/{js}/ 0/1 1 {secs}' if i<len(g) else 'true')
open(out,'w').write('\n'.join(L)+'\n'); print(len(G),'found',len(g),'taken'); 
for i in g[:4]: print(i,G[i])
