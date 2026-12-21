"""Asynchronous parallel version of search.Search (same decisions, same bound, same pruning).

search.py expands one node, then waits for its few children; most workers idle. Here every free
worker immediately gets the most promising open state. A worker evaluates the LP *and* generates
the children, states travel as compressed bytes, the main process only keeps the queue.
Proven lower bound = min f over open and in-flight nodes; nothing is dropped except nodes with
f >= best plan and states already reached no later.

cuts='s' passes the remaining time to the LP exactly like search.py does (in seconds, although
bound3.solve reads hours, so its time cuts stay loose but valid); cuts='h' passes hours. No gain
from 'h' was measurable on wc20."""
import heapq, json, time, itertools, pickle, zlib, hashlib, os, multiprocessing as mp
from concurrent.futures import ProcessPoolExecutor, wait, FIRST_COMPLETED
import search, fast, fights
import numpy as np
from reach import Reach, SHOP_EQ
from search import *
from fast import solve_fast, solve_timed

def pack(st): return zlib.compress(pickle.dumps(st,5),1)
def unpack(b): return pickle.loads(zlib.decompress(b))
_S=None; _CUT='s'
def compress_xpidx():
    """keep one entry per level in the rate table of reach_xp (same answers, short lists)"""
    for sk,(lv,pm) in list(search._XPIDX.items()):
        d=dict(zip(lv,pm)); search._XPIDX[sk]=(list(d),list(d.values()))
def _winit(req,maxr,xpidx,cuts,every=True,root=None):
    global _S,_CUT,_ROOT
    _ROOT=root
    if os.name=='nt':                      # above normal priority: the PC is reserved for the search
        import ctypes; k=ctypes.WinDLL('kernel32'); k.GetCurrentProcess.restype=ctypes.c_void_p
        k.SetPriorityClass(ctypes.c_void_p(k.GetCurrentProcess()),0x8000)
    search._init(req,maxr,xpidx); compress_xpidx(); _S=Search(req); _S.pool=None; _S.every=every; _CUT=cuts
def closure(req,st,Trem):
    """what is reachable at all within Trem; None for goals the native LP cannot handle"""
    return Reach(req,st,Trem) if Trem<INF and not (req.mxp or req.pool or req.purchases) else None
def lp_bound(req,st,Trem,cuts,R=None):
    if R is not None: return solve_fast(req,st,(R.caps(),frozenset(),frozenset()),Trem/3600,R)
    caps=reach_caps(st,Trem)
    return solve_fast(req,st,(caps,frozenset(),frozenset()),(Trem/3600 if cuts=='h' else Trem) if Trem<INF else None)
def bound(req,st,Trem,cuts):
    if not timed(req,Trem):
        R=closure(req,st,Trem); return lp_bound(req,st,Trem,cuts,R),R
    return solve_timed(req,st,Trem,lambda t,w: Reach(req,st,t,w))
def timed(req,Trem): return Trem<INF and not (req.mxp or req.pool or req.purchases)
def _rootbound(UB):
    """lower bound of the start state (s) over all actions, for plans faster than UB"""
    mc=fast.MAXCASES; fast.MAXCASES=127; o,_=bound(_S.req,_ROOT,UB,_CUT); fast.MAXCASES=mc; return INF if o['status']==2 else o['LB_h']*3600 if o['status']==0 else 0.0
def _work(blob,t,f,UB):
    """LP of one state and, unless pruned, its children: (h, [(t, key, step, goal reached, state)], times)"""
    t0=time.perf_counter(); st=unpack(blob); _S.UBcut=UB; o,R=bound(_S.req,st,UB-t,_CUT); t1=time.perf_counter()
    if o['status']==2: return INF,[],(t1-t0,0)          # infeasible: no plan faster than UB from here
    h=o['LB_h']*3600 if o['status']==0 else 0.0         # solver trouble is no proof: keep the node
    if max(f,t+h)>=UB: return h,[],(t1-t0,0)
    n=Node(t,st,[],max(f,t+h)); n.lp=o; n.h=h; n.R=R; out=[]
    for kid in _S.gen_kids(n):
        c=_S.make_child(n,kid)
        if c is None: continue
        done=goal_done(_S.req,c.st)
        if c.f>=UB and not done: continue                # proven: no better plan continues this way
        k=hashlib.blake2b(repr(skey(c.st)).encode(),digest_size=16).digest()
        out.append((c.t,k,c.plan,done,pack(c.st),c.f))
    return h,out,(t1-t0,time.perf_counter()-t1)

_MALUS=frozenset(g for g,v in GLOBAL.items() if not all(good(m) for m in v['mods']))
class Dominance:
    """drop a state if one that was evaluated before is no later and has at least as much of everything: XP, mastery,
    pool, marks, items, GP, and the same or more purchases. More of anything never makes a plan slower (boosts
    with a malus, some agility obstacles, must be equal), so whatever the dropped state could still do, the other one can do at least as fast."""
    def __init__(s): s.col={}; s.b={}; s.hits=0
    def vec(s,st,t):
        v={('t',):-t,('gp',):st.gp}
        for n,d in (('xp',st.xp),('mxp',st.mxp),('pool',st.pool),('item',st.items),('marks',getattr(st,'marks',{}))):
            for k,x in d.items():
                if x>0: v[n,k]=x
        for k in v: s.col.setdefault(k,len(s.col))
        a=np.zeros(len(s.col)); a[[s.col[k] for k in v]]=list(v.values()); return a
    def dominated(s,st,t):
        """is st at time t dominated?  if not, remember it"""
        own=frozenset(getattr(st,'gown',()))|{'shop:'+p for p in st.owned}; v=s.vec(st,t); d=len(v); need=np.nonzero(v)[0]
        for o,(n,M) in s.b.items():
            if not o>=own or (o-own)&_MALUS: continue
            k=need[(need<M.shape[1])&(need>0)]
            if (v[need[need>=M.shape[1]]]>0).any(): continue      # nobody there has that quantity
            W=M[:n]; ok=W[:,0]>=v[0]                # column 0 is -t
            for c in k:
                if not ok.any(): break
                ok&=W[:,c]>=v[c]
            if ok.any(): s.hits+=1; return True
        n,M=s.b.get(own,(0,np.zeros((64,d))))
        if M.shape[1]<d: M=np.hstack([M,np.zeros((M.shape[0],d-M.shape[1]))])
        if n==M.shape[0]: M=np.vstack([M,np.zeros_like(M)])
        M[n]=v; s.b[own]=(n+1,M); return False
def subgoals(o,st,D):
    """prices with a value for levels the LP solution needs but does not price: there a locked action may earn the XP that
    unlocks it. The best way to train such a skill gets a small value (.15 s per s), so it is done when nothing better is."""
    need={}
    for a,x in o.get('use',{}).items():
        for k,l in base_reqs(a):
            if k[0]=='xp' and cur(st,k)<l-1e-6 and x>10: need[k]=min(need.get(k,1e18),l)
    if not need: return D
    D=dict(D)
    for k,l in need.items():
        m=max([finish_rates(b,rates(b,st,False,None,extra=[]),[],None)['xp'] for b in SIMACT if b.skill==k[1] and reqs_met(base_reqs(b),st)] or [0])
        if m>0: D[('thr',k,l)]=D.get(('thr',k,l),0)+.15/m
    return D
_MADE=set(i for a in SIMACT if a.kind!='combat' for i in a.outputs)
def drop_time(i,st,R):
    """expected time to find a piece that only monsters drop, at the present strength (0: there are other sources)"""
    if i in _MADE or i in SHOP_EQ: return 0.0
    q=max([_free(a,st)['items'].get(i,0) for a in fights.FIGHTS if a in R.acts and any(x==i for x in _loot(a))] or [0]); return 1/q if q>0 else INF
def _loot(a): return CB.MON[a.extra['mon']]['loot']
def wish(req,o,st,left,ban=()):
    """equipment for fights: (piece, prices to get it, s) with the largest gain, or None. Gain = fighting time saved at the present
    level, cost = lower bound of the time to get it. Only for play-outs: a guess, the search itself decides nothing by it."""
    use={}
    for a,x in o.get('use',{}).items():
        if a.kind=='combat': use[a.extra['mon']]=use.get(a.extra['mon'],0)+x
    if not use or sum(use.values())<60: return None
    R=o['R']; sk={a.skill for a in o['use'] if a.kind=='combat'} if any(k in fights.CS for k in req.xp) else None
    acts=[a for a in fights.FIGHTS if a.extra['mon'] in use and a in R.acts and (sk is None or a.skill in sk)]     # any style, unless a combat level is the goal
    own=fights.equipment(st,False); D=o['duals']
    P=_S.P; P.st=st; P.duals=D
    full=lambda s2: max([(P.value(a,r),a.name) for a in acts for v in ('eatFood',) for r in [_free(a,s2)] if r['aps']>0] or [(0,'')])[0]
    v0=full(st); lv=dict(zip(fights.CS,fights.levels(st,False))); c=[]
    if v0<=0: v0=1e-9
    T=min(left,sum(use.values())/v0)                      # the LP's fights take 1/v0 times as long at the present strength
    for i in R.gearall:
        if i in own or i in ban or not all(level(q)<=lv.get(k[1],1) for k,q in fights.EQ[i]['reqs']): continue
        s2=st.copy(); s2.items[i]=1.0; v=full(s2)
        if v>v0*1.02: c.append((T*(1-v0/v),i))
    best=None
    for g,i in sorted(c,reverse=True)[:6]:
        if best and g<=best[0]: break
        w=drop_time(i,st,R)
        if w>=g/2: continue
        q=Req(); q.label='gear'; q.items={i:1}; z,_=bound(q,st,max(60.0,min(left,g)),_CUT)
        if z['status']==0:
            w=max(w,z['LB_h']*3600)
            if best is None or g-w>best[0]: best=(g-w,i,z,q,min(g,3*w+300))
    return best if best and best[0]>0 else None
def _free(a,st):
    """rates of a fight if food were no question"""
    s=st.copy(); s.items['melvorD:Shark']=1e6; r=finish_rates(a,rates(a,s,False,None,extra=[(fights.EAT,{},1)]),[],None)
    if r['aps']<=0: r=finish_rates(a,rates(a,s,False,None,extra=[]),[],None)
    r['items'].pop('melvorD:Shark',None); return r
def _rollout(blob,t,UB):
    """play greedily from a state to the goal, best LP value first, prices refreshed every few steps: (time, steps) or None.
    Only finds plans, proves nothing. Uses the preselected actions, like the plan phase."""
    n=Node(t,unpack(blob),[],t); ev=_S.every; _S.every=False; _S.UBcut=UB; mc=fast.MAXCASES; fast.MAXCASES=1; ch=_S.P.chunk; _S.P.chunk=min(ch,UB/25); _S.tmax=UB/40; t0=time.time(); k=kl=0; tl=t; d=None; goal=None; ban=set(); limit=INF
    try:
        while n.t<UB and time.time()-t0<ROLL_S:
            if goal_done(_S.req,n.st): return n.t,n.plan
            if goal is not None and all(n.st.items.get(i,0)>=1-1e-9 for i in goal.items): goal=None; d=None; _S.P.wish=()
            if goal is not None and n.t>limit: ban.update(goal.items); goal=None; d=None; _S.P.wish=()     # dearer than thought
            if d is None or k-kl>=25 or k>kl and n.t-tl>=UB/40:
                kl=k; tl=n.t
                t1=time.time(); o,_R=bound(goal or _S.req,n.st,UB-n.t,_CUT)
                if time.time()-t1>4: fast.COARSE=True          # prices need no proof
                if o['status']==2 or o['status']==0 and n.t+o['LB_h']*3600>=UB: return None
                d=subgoals(o,n.st,o.get('duals') or d or {})
                if goal is None and any(a.kind=='combat' for a in o.get('use',())):
                    o['R']=_R; w=wish(_S.req,o,n.st,UB-n.t,ban)
                    if w: goal=w[3]; d=subgoals(w[2],n.st,w[2]['duals']); _S.P.wish=tuple(goal.items); limit=n.t+w[4]
            if TRACE and kl==k: TRACE(n,o,goal)
            n.lp={'duals':d}; k+=1; c=None
            for kid in _S.gen_kids(n)[:5]:
                c=_S.make_child(n,kid)
                if c is not None: break
            if c is None:                     # nothing worth doing at these prices: they may be out of date
                if kl==k-1: return None
                kl=-10**9; continue
            n=c
        return None
    finally:
        if TRACE: TRACE(n,None,None)
        _S.P.wish=(); fast.COARSE=False; _S.tmax=INF; _S.every=ev; fast.MAXCASES=mc; _S.P.chunk=ch
class PNode:
    __slots__=('t','blob','parent','step','kids','key','stage')
    def __init__(s,t,blob,parent,step,key): s.t=t; s.blob=blob; s.parent=parent; s.step=step; s.kids=None; s.key=key; s.stage=0
def hms(s): s=max(0,int(s)); return f"{s//3600}:{s//60%60:02d}:{s%60:02d}"
def write_status(file,**d):
    """live status for watch.py; never lets a locked or missing file disturb the search"""
    if not file: return
    try:
        os.makedirs(os.path.dirname(file) or '.',exist_ok=True); tmp=file+'.tmp'
        with open(tmp,'w') as fh: json.dump(dict(d,updated=time.time()),fh)
        os.replace(tmp,file)
    except OSError: pass
def path(n):
    out=[]
    while n is not None and n.step is not None: out=n.step+out; n=n.parent
    return out

ROLL_S=float(os.environ.get('ROLL_S',120)); TRACE=None      # TRACE: for tests, called at every refresh of the prices
STAGES=(.05,.02,.01)
def _play(limit):
    z=_rollout(pack(_ROOT),0.0,limit); return limit,z
def first_plan(req,log=True,workers=None,eps=0.0):
    """a first plan from play-outs of the start state, one process per time limit: (time s, plan) or (INF, None).
    The limit decides which prices a play-out follows, so limits are tried side by side and the shortest plan is kept;
    then once more with limits around it."""
    global _S,_CUT
    maxr=max_rates(bound3.solve(req,State())['cols']); search._init(req,maxr,dict(search._XPIDX)); compress_xpidx()
    _S=Search(req); _S.pool=None; _S.every=False; _CUT='s'; root=_S.root_st; o,_=bound(req,root,INF,'s'); best=(INF,None)
    if o['status']!=0 or not o['LB_h']: return best
    lb=o['LB_h']*3600; W=min(workers or os.cpu_count() or 4,20); t0=time.time()
    for _ in range(25):                  # the shortest horizon in which the goal is not ruled out gives the scale
        o,_r=bound(req,root,lb*1.5,'s')
        if o['status']!=2: break
        lb*=1.5
    if o['status']==0: lb=max(lb,o['LB_h']*3600)
    span=1.0; rnd=0
    while rnd<3:
        # with few workers the first limits reach only 12x the bound: if none of them gives a plan, try the next
        # range up (12x-144x, ...) before the greedy fallback planner is used
        lim=[lb*1.05*span*12**(k/max(W-1,1)) for k in range(W)] if rnd==0 else [best[0]*(1-.012*k) for k in range(W)]
        old=best[0]; end=None; left=len(lim)
        with mp.get_context('spawn').Pool(W,_winit,(req,maxr,dict(search._XPIDX),'s',False,root)) as pool:     # leaving it ends the rest
            it=pool.imap_unordered(_play,lim)
            while left and not (end and time.time()>end):
                try: l,z=it.next(timeout=1.0)
                except mp.TimeoutError: continue
                left-=1
                if log and not z: print(f"  play-out below {l/3600:.3f} h: none after {time.time()-t0:.0f} s",flush=True)
                if z and z[0]<best[0]:
                    best=z; end=time.time()+max(15.0,.5*(time.time()-t0))        # shorter limits get some more time
                    if log: print(f"  play-out plan {z[0]/3600:.4f} h (limit {l/3600:.2f} h) after {time.time()-t0:.0f} s",flush=True)
                    if eps:              # good enough already: no plan shorter than the cut
                        o,_=bound(req,root,best[0]/(1+eps),'s')
                        if o['status']==2 or o['status']==0 and o['LB_h']*3600*(1+eps)>=best[0]: return best
        if not best[1] and rnd==0 and span<144: span*=12; continue
        if not best[1] or best[0]>=old*(1-2e-3): break
        rnd+=1
    return best
def run(req,UB=INF,plan=None,tlimit=3600,report=60,workers=4,cuts='s',log=True,root=None,status=None,name='',every=True,eps=0.05,proven=0.0,rootp=0.0,stages=None,begin=None):
    if not FARMING and req.xp.get('melvorD:Farming',0)>0: raise ValueError('Farming runs in the background: no goal with Farming XP')
    t0=time.time(); best=plan; cnt=itertools.count(); S=Search(req); root=root or S.root_st
    # proven: lower bound over ALL actions known so far (s). The LP of the root covers every action in both phases, so
    # its value counts in the plan phase too; it is solved again whenever the best plan got shorter.
    # rootp: the part of it that comes from the LP of the start state alone. It holds for every plan made of the actions the
    # search knows, wherever they switch; the bound of the finished search only for plans that switch at the stops.
    # stages: {tolerance: [seconds since begin, best plan h, proven bound h]}, one search passes them one by one.
    stages={} if stages is None else stages; begin=begin or t0; rootfly={}; rootcut=INF
    def mark():
        if not (UB<INF and proven>0): return
        for e in sorted({*(x for x in STAGES if x>eps),eps},reverse=True):
            if e not in stages and UB<=proven*(1+e)+1e-6:
                stages[e]=[round(time.time()-begin,1),UB/3600,proven/3600,rootp/3600]
                if log: print(f"  STAGE {e:.1%} after {hms(time.time()-begin)}: plan {UB/3600:.4f} h, proven at most {UB/proven-1:.2%} slower than the best possible (start bound alone {UB/rootp-1 if rootp>0 else INF:.2%})",flush=True)
    state='starting'; laststat=0.0; nlp=nexp=0
    def stat(): write_status(status,name=name or req.label,state=state,start=t0,limit=tlimit,proof=every,LB_h=LB/3600,UB_h=UB/3600 if UB<INF else None,eps=eps,begin=begin,proven_h=proven/3600,root_h=rootp/3600,stages=[[e,*v] for e,v in sorted(stages.items(),reverse=True)],hist=hist,lps=nlp,open=len(heap) if state!='starting' else 0,workers=workers)
    hist=[]; LB=0.0; stat()
    maxr=max_rates(bound3.solve(req,root)['cols'])
    ex=ProcessPoolExecutor(workers,mp_context=mp.get_context('spawn'),initializer=_winit,initargs=(req,maxr,dict(search._XPIDX),cuts,every,root))
    # two queues over the same nodes: heap (lowest bound first) raises the lower bound, deep (weighted A*, prefers
    # states near the goal) finds good plans early. An entry is stale once its node has moved on to the next stage.
    heap=[]; deep=[]; turn=0; every_deep=5 if every else 2
    def push(f,n):
        e=next(cnt); heapq.heappush(heap,(f,-n.t,e,n,n.stage)); heapq.heappush(deep,(n.t+1.5*(f-n.t),-n.t,e,n,n.stage,f))
    def clean(h):
        while h and h[0][3].stage!=h[0][4]: heapq.heappop(h)
        return h
    # tolerance eps: only plans shorter than cut() = UB/(1+eps) are still looked for. Whatever is dropped has no plan
    # below the cut of that moment, which is never below the final one, so in the end optimum >= UB/(1+eps).
    dom=Dominance()
    def cut(): return UB/(1+eps)
    rolls={}; nroll=0; every_roll=12 if every else 6           # share of the tasks spent on playing plans to the end
    push(proven,PNode(0.0,pack(root),None,None,b'')); fly={}; seen={}; LB=0.0
    nlp=nexp=0; tl=tg=0.0; last=time.time(); done=False; goal=None
    state='running'
    def lower(): return min([clean(heap)[0][0] if clean(heap) else INF]+[f for _,f in fly.values()])
    try:
        while time.time()-t0<tlimit:
            while clean(heap) and len(fly)<2*workers:
                if heap[0][0]>=cut()-1e-6: heap.clear(); deep.clear(); break
                turn+=1
                if turn%every_deep==0 and clean(deep): _,_,_,n,_,f=heapq.heappop(deep)
                else: f,_,_,n,_=heapq.heappop(heap)
                n.stage+=1
                if f>=cut()-1e-6: n.kids=(); n.blob=None; continue
                if n.kids is not None:
                    nexp+=1
                    for t,k,step,g,blob,fc in n.kids:
                        c=PNode(t,blob,n,step,k)
                        if g:
                            if t<UB:
                                UB=t; goal=c; best=path(c)
                                if log: print(f"  plan {UB/3600:.4f} h  LB {LB/3600:.4f} h",flush=True)
                        elif max(f,t,fc)<cut() and seen.get(k,INF)>t: push(max(f,t,fc),c)
                    n.kids=(); continue
                if seen.get(n.key,INF)<=n.t: continue      # same state reached no later before
                seen[n.key]=n.t
                if (nlp+len(fly))%every_roll==0 and len(rolls)<max(1,workers//4): rolls[ex.submit(_rollout,n.blob,n.t,UB)]=n
                if dom.dominated(unpack(n.blob),n.t): n.kids=(); n.blob=None; continue
                fly[ex.submit(_work,n.blob,n.t,f,cut())]=(n,f); n.blob=None
            if not fly and not heap:
                LB=max(LB,cut()); done=True
                if every: proven=max(proven,cut())
                for fu,c_ in rootfly.items(): rootp=max(rootp,min(fu.result(),c_)); proven=max(proven,rootp)       # may spare the proof phase
                rootfly.clear()
                mark(); break
            LB=max(LB,min(lower(),cut()))
            if every: proven=max(proven,LB)
            mark()
            if UB<=proven*(1+eps)+1e-6: LB=max(LB,proven); done=True; break
            if not every and not rootfly and cut()<rootcut-1: rootcut=cut(); rootfly[ex.submit(_rootbound,rootcut)]=rootcut
            for fu in [x for x in rootfly if x.done()]: c_=rootfly.pop(fu); rootp=max(rootp,min(fu.result(),c_)); proven=max(proven,rootp)
            for fu in [x for x in rolls if x.done()]:
                n=rolls.pop(fu); z=fu.result(); nroll+=1
                if z and z[0]<UB:
                    UB=z[0]; best=path(n)+z[1]
                    if log: print(f"  plan {UB/3600:.4f} h  LB {LB/3600:.4f} h  (played on from {n.t/3600:.2f} h)",flush=True)
            for fu in wait(fly,timeout=1,return_when=FIRST_COMPLETED)[0]:
                n,f=fly.pop(fu); h,kids,(a,b)=fu.result(); nlp+=1; tl+=a; tg+=b
                f=max(f,n.t+h)
                if f<cut() and kids: n.kids=kids; push(f,n)
            if time.time()-laststat>2:
                laststat=time.time(); x=laststat-t0
                if UB<INF and LB>0 and (not hist or x-hist[-1][0]>=5):
                    hist.append((round(x,1),LB/3600,UB/3600)); hist[:]=hist if len(hist)<400 else hist[::2]
                stat()
            if log and time.time()-last>report:
                last=time.time()
                print(f"  [{last-t0:.0f}s, max {hms(t0+tlimit-last)} left] LB {LB/3600:.4f} h  UB {UB/3600:.4f} h  open {len(heap)}  expanded {nexp}  LPs {nlp}  ({nlp/(last-t0):.0f}/s, LP {1000*tl/max(nlp,1):.0f} ms, children {1000*tg/max(nlp,1):.0f} ms)",flush=True)
        state='proved' if done else 'time limit'
    except BaseException: state='aborted'; raise
    finally:
        mark(); stat()
        ex.shutdown(wait=True,cancel_futures=True)      # running LPs finish (well under a second)
    return {'UB_h':UB/3600,'LB_h':LB/3600,'gap':(UB-LB)/UB if UB<INF else None,'proven_h':proven/3600,'root_h':rootp/3600,'eps':eps,'dominated':dom.hits,'rollouts':nroll,'proved':done,'plan':best,'expanded':nexp,'lps':nlp,'secs':time.time()-t0}
