# pralp.py <json of pralp.js> [show]: how prayer points and potions would be shared out best among the fights of a plan: a linear program, with what is there up to each fight (order kept) and with the totals only (any order)
import sys, json, numpy as np, highspy
d=json.load(open(sys.argv[1])); B=d['blocks']; A=np.array(d['avail'],float); n=len(B); R=A.shape[1]
def solve(cum, only=None):
    h=highspy.Highs(); h.setOptionValue('output_flag',False); cols=[]; inf=highspy.kHighsInf
    rows=n+(n*R if cum else R); lo=[1.0]*n+[-inf]*(rows-n); up=[1.0]*n+(list(A.flatten()) if cum else d['end']); start=[0]; idx=[]; val=[]; cost=[]
    for k,b in enumerate(B):
        for o in b['opts']+[[b['t'],b['now'][0],b['now'][1],b['now'][2],b['now'][3]]]:
            if only=='pray' and not (o[2]==b['now'][1]): continue
            use={}; 
            if o[1]>0: use[0]=o[1]
            if o[2]>=0 and o[3]>0: use[1+o[2]]=o[3]
            cols.append((k,o)); cost.append(o[0]); idx.append(k); val.append(1.0)
            for r,q in use.items():
                if cum:
                    for K in range(k,n): idx.append(n+K*R+r); val.append(q)
                else: idx.append(n+r); val.append(q)
            start.append(len(idx))
    lp=highspy.HighsLp(); lp.num_col_=len(cols); lp.num_row_=rows; lp.col_cost_=np.array(cost); lp.col_lower_=np.zeros(len(cols)); lp.col_upper_=np.ones(len(cols)); lp.row_lower_=np.array(lo); lp.row_upper_=np.array(up)
    lp.a_matrix_.format_=highspy.MatrixFormat.kColwise; lp.a_matrix_.start_=np.array(start); lp.a_matrix_.index_=np.array(idx); lp.a_matrix_.value_=np.array(val)
    h.passModel(lp); h.run(); s=h.getSolution(); return h.getInfo().objective_function_value,cols,np.array(s.col_value),np.array(s.row_dual)
now=sum(b['t'] for b in B); print('plan %.2f h of %.1f, points %.0f'%(now,d['T'],d['end'][0]))
for cum,only,nm in ((True,'pray','prayers only, order kept'),(True,None,'prayers and potions, order kept'),(False,'pray','prayers only, any order'),(False,None,'prayers and potions, any order')):
    v,c,x,y=solve(cum,only); print('%-34s %.2f h, %.2f h less'%(nm,v,now-v)); 
    if cum and only is None: best=(c,x)
    if not cum: print('   a point is worth %.3f s, a potion'%(-y[n]*3600),', '.join('%s %.1f s'%(d['pots'][r-1],-y[n+r]*3600) for r in range(1,R) if y[n+r]<-1e-9))
if len(sys.argv)>2:
    c,x=best; by={}
    for (k,o),q in zip(c,x):
        if q>1e-3: by.setdefault(k,[]).append((q,o))
    out=[]
    for k,l in by.items():
        b=B[k]; t=sum(q*o[0] for q,o in l); out.append((b['t']-t,k,b,l))
    for g,k,b,l in sorted(out,key=lambda z:-abs(z[0]))[:int(sys.argv[2])]:
        print('%+.2f h'%-g,b['k'],'%.0f h'%b['h'],b['name'],'%.1f h'%b['t'],'now',b['now'][3] or 'none',round(b['now'][0]),d['pots'][b['now'][1]] if b['now'][1]>=0 else '-','->',' | '.join('%.0f%% %s %.0f pts %s %.0f'%(100*q,o[4] or 'none',o[1]*q,d['pots'][o[2]] if o[2]>=0 else '-',o[3]*q) for q,o in sorted(l,key=lambda z:-z[0])[:3]))
