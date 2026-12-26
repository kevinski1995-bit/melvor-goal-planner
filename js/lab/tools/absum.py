# absum.py <folder> <tag-cmd> [names q,r,u] [lines]: several builds on the same random games (quick.js, one block "games ..." per build): each against the first, geometric mean of the time after 10/20/40 s and at the end, and the first plan
import sys,glob,re,math
d,tag=sys.argv[1:3]; names=(sys.argv[3] if len(sys.argv)>3 else 'q,r,u').split(','); show=int(sys.argv[4]) if len(sys.argv)>4 else 12
import os; SKIP=os.environ.get('SKIP','')      # games whose line has this are left out, e.g. SKIP='Mist/|Standard|Augmented|Superior|Darkness/' (phases that no player can ask for)
R={}; info={}; bad=[]
for f in glob.glob(f'{d}/check-{tag}-*.txt'):
    k=0
    for l in open(f,errors='replace'):
        if SKIP and re.search(SKIP,l): continue
        if l.startswith('QUICK'):
            a,b=l.split('|',1); w=a.split(); R[(w[1],w[2],k)]=[None if x in('-','null','NaN') else float(x) for x in w[3:9]]; info[w[1]]=b.strip()
        elif l.startswith('games'): k+=1
        elif 'BAD' in l[:12] or 'rror' in l: bad.append((f.split('-')[-1],k,l[:160].strip()))
G=sorted({(g,s) for g,s,k in R})
def med(l): l=sorted(l); return l[len(l)//2] if l else float('nan')
print(len(G),'games x seeds,',len(R),'runs; bad',len(bad))
for b in bad[:6]: print('  ',b)
for j,n in enumerate(names[1:],1):
    P=[(g,s,R[(g,s,0)],R[(g,s,j)]) for g,s in G if (g,s,0) in R and (g,s,j) in R]
    out=[]
    for c,t in enumerate(['10 s','20 s','40 s','end']):
        l=[math.log(b[c]/a[c])*100 for _,_,a,b in P if a[c] and b[c]]; no=[sum(1 for _,_,a,b in P if not a[c]),sum(1 for _,_,a,b in P if not b[c])]
        out.append(f'{t}: mean {sum(l)/max(1,len(l)):+.2f} % median {med(l):+.2f} (n {len(l)}, none {no[0]}/{no[1]}, better>1% {sum(x<-1 for x in l)}, worse>1% {sum(x>1 for x in l)})')
    print(n,'against',names[0],':'); [print('   ',o) for o in out]
    fa=[a[4] for _,_,a,b in P if a[4] is not None and b[4] is not None]; fb=[b[4] for _,_,a,b in P if a[4] is not None and b[4] is not None]
    q=lambda l,x: sorted(l)[min(len(l)-1,int(x*len(l)))] if l else float('nan')
    print(f'    first plan: median {med(fa):.1f} -> {med(fb):.1f} s, 90 % {q(fa,.9):.1f} -> {q(fb,.9):.1f}, 97 % {q(fa,.97):.1f} -> {q(fb,.97):.1f}, most {max(fa or [0]):.1f} -> {max(fb or [0]):.1f}')
    # best of both seeds
    B={}
    for g,s,a,b in P: B.setdefault(g,[]).append((a[3],b[3]))
    l=[math.log(min(y for _,y in v)/min(x for x,_ in v))*100 for v in B.values() if len(v)>1 and all(x and y for x,y in v)]
    print(f'    better of two seeds at the end: mean {sum(l)/max(1,len(l)):+.2f} % median {med(l):+.2f} (n {len(l)})')
    D=sorted(((math.log(b[3]/a[3])*100,g,s,a,b) for g,s,a,b in P if a[3] and b[3]),key=lambda z:z[0])
    for z in D[:show//2]+D[-show//2:]: print(f'      {z[0]:+7.1f} % {z[1]} seed {z[2]} {z[3][3]} -> {z[4][3]} h, first {z[3][4]} -> {z[4][4]} s | {info[z[1]][:120]}')
