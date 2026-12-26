# rts.py <worker plan> [min hours]: XP per hour of the long blocks in order
import json,sys,math
def lev(x):
    s=0;l=1
    while l<120:
        s+=math.floor(l+300*2**(l/7)); 
        if s/4>x: break
        l+=1
    return l
d=json.load(open(sys.argv[1])); m=float(sys.argv[2]) if len(sys.argv)>2 else 1.5; print(round(d['seconds']/3600,2))
for i,g in enumerate(d['genes']):
    if g[0]=='do' and len(g)>8 and isinstance(g[8],list) and len(g[8])>4 and g[8][3]>m*3600:
        n=g[8]; print(f"{n[4]/3600:7.1f} h +{n[3]/3600:6.2f}  {g[1].replace('melvorD:','').replace('melvorF:','').replace('StrongholdOfThe','')[:34]:34s} {n[0]:9s} {lev(n[1])}>{lev(n[2])} {(n[2]-n[1])/n[3]*3.6:7.1f}k/h  {str(g[2]).replace('melvorD:','').replace('melvorF:','')[:44]} {str(g[3])[:40]}")
