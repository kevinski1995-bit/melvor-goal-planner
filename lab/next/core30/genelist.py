#!/usr/bin/env python3
"""genelist.py <plan file> [min hours, 0.5]: the steps of a plan with the times that stand in its genes (no simulation), short ones summed up"""
import sys,json
d=json.load(open(sys.argv[1])); d=d.get('plan',d) if 'genes' not in d else d; m=float(sys.argv[2]) if len(sys.argv)>2 else 0.5; G=d['genes']; print(f"{d['seconds']/3600:.1f} h, {len(G)} genes"); small=[0,0]; buys=[]
def flush():
    if small[0] or buys: print(f"        {small[0]/3600:5.2f} h  ({small[1]} short steps{'; buys '+', '.join(buys) if buys else ''})"[:230])
    small[0]=small[1]=0; buys.clear()
nm=lambda s: s.split(':')[-1] if isinstance(s,str) and '&' not in s else '&'.join(x.split(':')[-1] for x in str(s).split('&'))
for g in G:
    if g[0]!='do': buys.append(':'.join(str(x).split(':')[-1] for x in g[1:2]) if g[0]=='buy' else g[0]); continue
    n=g[8] if len(g)>8 and isinstance(g[8],list) else None; t=n[3] if n else 0
    if t<m*3600 and n: small[0]+=t; small[1]+=1; continue
    flush(); u=g[3]; print(f"{(n[4]/3600 if n else 0):7.1f} {t/3600:5.2f} h  {nm(g[1])} {g[2] or ''}{' ['+g[5]+']' if g[5:6] and g[5] else ''} until {' '.join(nm(x) if isinstance(x,str) else str(round(x)) for x in u)}"[:200])
flush()
