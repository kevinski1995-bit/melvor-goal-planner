"""Dominance.dominated against its plain definition on random states.  usage: t_dominance.py"""
import psearch,random; from psearch import *
class O:                                  # reference: the definition, written as plainly as possible
    def __init__(s): s.l=[]
    def dominated(s,st,t):
        own=set(getattr(st,'gown',()))|{'shop:'+p for p in st.owned}
        D=lambda x:[x.xp,x.mxp,x.pool,x.items,getattr(x,'marks',{})]
        for o,a,ta in s.l:
            if own<=o and not (o-own)&psearch._MALUS and ta<=t and a.gp>=st.gp and all(p.get(k,0)>=v for p,q in zip(D(a),D(st)) for k,v in q.items() if v>0): return True
        s.l.append((own,st,t)); return False
r=random.Random(3); A=Dominance(); B=O(); n=0; ks=['melvorD:Woodcutting','melvorD:Fishing']; own=list(GLOBAL)[:3]+sorted(psearch._MALUS)[:2]
for i in range(6000):
    st=State(); st.gp=r.randrange(4); st.xp[ks[r.randrange(2)]]=r.randrange(3); st.items={x:r.randrange(3) for x in r.sample(['a','b','c','d'],2)}
    st.gown={g for g in own if r.random()<.2}; t=r.randrange(5)
    x,y=A.dominated(st,t),B.dominated(st,t); n+=y; assert x==y,(i,x,y)
print('dominance ok, 6000 random states,',n,'dominated')
