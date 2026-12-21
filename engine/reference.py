"""Reference plans (engine/reference/<goal>.json) and the regression test for the bounds.

  python engine/reference.py check [goal ...]     replay every reference plan and bound the rest of it at every state:
                                                  a bound above the time the plan still takes is an error (exit code 1)
  python engine/reference.py add goal             store runs/plan_<goal>.json (written by every run) if it is better
  python engine/reference.py show goal            tightness bound/rest at every state: where the bound gives time away

Run `check` before every commit that touches the model, the bound or the search."""
import glob, json, multiprocessing as mp, os, subprocess, sys, time
D=os.path.dirname(os.path.abspath(__file__)); REF=os.path.join(D,'reference'); RUNS=os.path.join(os.path.dirname(D),'runs')
def rules():
    from model import SETTINGS
    from planner2 import KEEP
    return {'settings':SETTINGS,'keep_one_of':sorted(KEEP)}
def replay(req,plan,st=None):
    """states of the plan: [(t, state before the step, step)], final time, final state; raises if a step is impossible"""
    import blocks
    from planner2 import Planner, keepq
    from model import State
    from model import sells
    P=Planner(req,(st or State()).copy()); P.duals={}; P.t=0.0; P.plan=[]
    for k,v in (('gown',set()),('marks',{}),('pets',set()),('owned_items',set())):
        if not hasattr(P.st,k): setattr(P.st,k,v)
    P.st.noshop=False; out=[]
    for e in plan:
        if e[1]=='buy':
            if not P.try_buy(e[2]): raise ValueError(f'cannot buy {e[2]} at {P.t:.0f} s')
        elif e[1]=='sell':
            i,x=e[2:]
            from bound3 import OPEN
            if i in OPEN and x>P.st.items.get(i,0)+1e-3:         # plan from before chests were opened: sell the contents
                for o,q in OPEN[i].items():
                    y=min(q*x,max(0.0,P.st.items.get(o,0)-keepq(o,req))); P.st.items[o]=P.st.items.get(o,0)-y; P.st.gp+=y*sells(o)
                continue
            if P.st.items.get(i,0)<x-1e-3: raise ValueError(f'cannot sell {x} {i} at {P.t:.0f} s')
            P.st.items[i]-=x; P.st.gp+=x*sells(i)
        elif e[1]=='do':
            opt,r,gs=blocks._find_opt(P,e[2]); out.append((P.t,P.st.copy(),e[2]))
            P.apply(opt[0],r,e[3])
            if opt[0].mastery: P.spend_pool()
            low=[i for i,q in P.st.items.items() if q<-1e-3]
            if low: raise ValueError(f'{low} below 0 at {P.t:.0f} s')
        else: raise ValueError(f'unknown step {e}')
    return out,P.t,P.st
def _bound(a):
    goal,t,st,T,last=a
    from t_search import G
    from t_bound import out_of
    from reach import Reach
    from fast import solve_timed
    r=G[goal](); UB=T*1.0001+1-t; o,R=solve_timed(r,st,UB,lambda x,w: Reach(r,st,x,w))
    return t,INF_ if o['status']==2 else o['LB_h']*3600 if o['status']==0 else None,out_of(R,last,r)[:3]
INF_=float('inf')
def check(goals,every=40,show=False):
    from t_search import G
    from planner2 import goal_done
    bad=0; jobs=[]; t0=time.time(); info={}
    for f in sorted(glob.glob(os.path.join(REF,'*.json'))):
        d=json.load(open(f,encoding='utf8')); g=d['goal']
        if goals and g not in goals: continue
        if d['rules']!=json.loads(json.dumps(rules())): print(g,'NOTE: stored under other rules (selling, inflow)')
        try: s,T,end=replay(G[g](),d['plan'])
        except (ValueError,KeyError) as e: print('BAD',g,'replay:',e); bad+=1; continue
        if abs(T-d['seconds'])>2 or not goal_done(G[g](),end): print('BAD',g,f"replay takes {T:.1f} s, stored {d['seconds']:.1f} s, goal reached {goal_done(G[g](),end)}"); bad+=1; continue
        info[g]=(T,[]); n=len(s); pick=sorted({round(k*(n-1)/max(1,min(n,every)-1)) for k in range(min(n,every))})
        jobs+=[(g,s[k][0],s[k][1],T,end) for k in pick]
    if not jobs: print('no reference plan checked'); return 1
    w=min(os.cpu_count() or 4,len(jobs),int(os.environ.get('REF_WORKERS',99)))
    with mp.get_context('spawn').Pool(w) as p: res=p.map(_bound,jobs,chunksize=1)
    for (g,t,_,T,_),(_,h,out) in zip(jobs,res):
        info[g][1].append((t,h)); rest=T-t
        if out: print('BAD',g,f'at {t:.0f} s: outside the closure',out); bad+=1
        if h is None: print('NOTE',g,f'at {t:.0f} s: LP not solved')
        elif h>rest*(1+1e-6)+1e-3: print('BAD',g,f'at {t:.0f} s: bound {h:.1f} s, the plan needs only {rest:.1f} s'); bad+=1
    for g,(T,l) in info.items():
        x=[(t,h/(T-t)) for t,h in l if h is not None and T-t>1]
        print(f"{g:10s} plan {T/3600:.4f} h  states {len(l)}  bound/rest: start {x[0][1]:.3f}  mean {sum(v for _,v in x)/len(x):.3f}  worst {min(v for _,v in x):.3f}")
        if show:
            for t,v in x: print(f"   {t/3600:7.3f} h  {v:.3f}  {'#'*int(50*v)}")
    print('OK' if not bad else f'{bad} ERRORS',f'({time.time()-t0:.0f} s)'); return bad
def add(goal):
    d=json.load(open(os.path.join(RUNS,f'plan_{goal}.json'),encoding='utf8')); f=os.path.join(REF,goal+'.json'); os.makedirs(REF,exist_ok=True)
    if os.path.exists(f):
        o=json.load(open(f,encoding='utf8'))
        if o['rules']==d['rules'] and (o['seconds'],o['proven_gap'])<=(d['seconds']+1e-3,d['proven_gap']): print('kept, the stored plan is at least as good'); return
    json.dump(d,open(f,'w',encoding='utf8',newline='\n'),indent=1); print('stored',f)
def export(goal,plan,seconds,proven,eps):
    """called at the end of a run"""
    try: c=subprocess.run(['git','rev-parse','--short','HEAD'],cwd=D,capture_output=True,text=True).stdout.strip()
    except OSError: c=''
    d={'goal':goal,'start':'new game (model.State())','seconds':seconds,'proven_bound_s':proven,'proven_gap':seconds/proven-1 if proven>0 else None,'eps':eps,'rules':rules(),'commit':c,'date':time.strftime('%Y-%m-%d'),'plan':plan}
    json.dump(d,open(os.path.join(RUNS,f'plan_{goal}.json'),'w',encoding='utf8'),indent=1)
if __name__=='__main__':
    a=sys.argv[1:] or ['check']
    if a[0]=='add': add(a[1])
    else:
        bad=check(a[1:],show=a[0]=='show')
        if len(a)==1: from t_end import end_to_end; bad=end_to_end() or bad     # the whole program too
        sys.exit(1 if bad else 0)
