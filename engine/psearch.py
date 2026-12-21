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
import search
from reach import Reach
from search import *
from fast import solve_fast, solve_timed

def pack(st): return zlib.compress(pickle.dumps(st,5),1)
def unpack(b): return pickle.loads(zlib.decompress(b))
_S=None; _CUT='s'
def compress_xpidx():
    """keep one entry per level in the rate table of reach_xp (same answers, short lists)"""
    for sk,(lv,pm) in list(search._XPIDX.items()):
        d=dict(zip(lv,pm)); search._XPIDX[sk]=(list(d),list(d.values()))
def _winit(req,maxr,xpidx,cuts,every=True):
    global _S,_CUT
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
def _work(blob,t,f,UB):
    """LP of one state and, unless pruned, its children: (h, [(t, key, step, goal reached, state)], times)"""
    t0=time.perf_counter(); st=unpack(blob); o,R=bound(_S.req,st,UB-t,_CUT); t1=time.perf_counter()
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

def run(req,UB=INF,plan=None,tlimit=3600,report=60,workers=4,cuts='s',log=True,root=None,status=None,name='',every=True,eps=0.01):
    t0=time.time(); best=plan; cnt=itertools.count(); S=Search(req); root=root or S.root_st
    state='starting'; laststat=0.0; nlp=nexp=0
    def stat(): write_status(status,name=name or req.label,state=state,start=t0,limit=tlimit,proof=every,LB_h=LB/3600,UB_h=UB/3600 if UB<INF else None,eps=eps,hist=hist,lps=nlp,open=len(heap) if state!='starting' else 0,workers=workers)
    hist=[]; LB=0.0; stat()
    maxr=max_rates(bound3.solve(req,root)['cols'])
    ex=ProcessPoolExecutor(workers,mp_context=mp.get_context('spawn'),initializer=_winit,initargs=(req,maxr,dict(search._XPIDX),cuts,every))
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
    def cut(): return UB/(1+eps)
    push(0.0,PNode(0.0,pack(root),None,None,b'')); fly={}; seen={}; LB=0.0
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
                seen[n.key]=n.t; fly[ex.submit(_work,n.blob,n.t,f,cut())]=(n,f); n.blob=None
            if not fly and not heap: LB=max(LB,cut()); done=True; break
            LB=max(LB,min(lower(),cut()))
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
        stat()
        ex.shutdown(wait=True,cancel_futures=True)      # running LPs finish (well under a second)
    return {'UB_h':UB/3600,'LB_h':LB/3600,'gap':(UB-LB)/UB if UB<INF else None,'eps':eps,'proved':done,'plan':best,'expanded':nexp,'lps':nlp,'secs':time.time()-t0}
