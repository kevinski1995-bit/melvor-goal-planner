# unopt.py <raw log> <from s> <to s>: share of the time in which functions ran without their compiled form
import re,sys,collections
f=sys.argv[1]; a=float(sys.argv[2])*1000; b=float(sys.argv[3])*1000; st={}; bad=collections.Counter(); n=collections.Counter()
for l in open(f,errors='ignore'):
    m=re.match(r'(\d+) (.*?)<JSFunction ([^ (>]+)',l)
    if not m: continue
    t=int(m[1]); k=m[3]
    if 'bailout' in m[2]:
        if k not in st or st[k] is None: st[k]=t
        n[k]+= a<=t<=b
    elif 'completed optimizing' in m[2]:
        if st.get(k) is not None: bad[k]+=max(0,min(t,b)-max(st[k],a)); st[k]=None
for k,t0 in st.items():
    if t0 is not None: bad[k]+=max(0,b-max(t0,a))
print(' '.join(f'{k} {100*v/(b-a):.0f}%/{n[k]}x' for k,v in bad.most_common(400) if k in ('duel','perform','special','gearUp','P.rates','fight_','fight','estimate','climb','play','narrow','quick','rank','tasks','numb','attacksMix','shares','at','rotate','foeOf','caught','fightsOf_','repair','mend','copy','sums','made')))
