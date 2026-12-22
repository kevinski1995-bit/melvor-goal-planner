"""Plan -> executable blocks (for the in-game mod later).

A block is one thing the player (or the mod) does until a checkable condition holds:
  {'nr', 'kind': 'do'|'buy', 'start_s', 'dur_s',
   'skill', 'action', 'action_id', 'variant',
   'gear': [item ids], 'potion': item id|None, 'tablets': [item ids],
   'until': [conditions], 'sell': [(item, qty)], 'buy': id}
A condition is machine-checkable by the mod:
  {'type':'level','skill','level'} | {'type':'mastery','action','level'} | {'type':'pool','skill','pct'}
  {'type':'item','item','qty'} | {'type':'funds','gp'} | {'type':'input_empty','item'}
  {'type':'goal'} | {'type':'time','seconds'}   (time = fallback timer, always present for 'do')

The plan is replayed with the real game rates (Planner engine), so start times, gear and the
reason each segment stopped are recomputed rather than parsed from text. Consecutive segments
of the same action with the same gear/potion are merged into one block; the milestones in
between are kept as 'via' (the mod can show them as progress steps).
"""
import json
from planner2 import *
from planner2 import _mastery_milestones

def iname(i):
    it=ITEMS.get(i)
    return it.get('name',i.split(':')[-1].replace('_',' ')) if it else i.split(':')[-1].replace('_',' ')
def gname(g):
    b=GLOBAL.get(g,{})
    if b.get('kind')=='shop':
        p=SHOP.get(b['pid'],{})
        return p.get('customName') or iname(p.get('contains',{}).get('items',[{}])[0].get('id','')) if p.get('contains',{}).get('items') else b['pid'].split(':')[-1].replace('_',' ')
    return g.split(':')[-1].replace('_',' ')
def sname(sk): return sk.split(':')[-1]

def stop_candidates(P,a,r):
    """same stops as Planner.step_len, each with its reason"""
    st=P.st; out=[(P.chunk,{'type':'time','seconds':P.chunk})]
    def c(d,why): out.append((d,why))
    r=buymat(st,r)
    if r.get('gp',0)<0: c(max(0.0,st.gp)/-r['gp'],{'type':'gp_empty'})
    for i,q in r['items'].items():
        if q<0 and i!='ANY_ITEM': c(max(0,st.items.get(i,0))/-q,{'type':'input_empty','item':i})
    for sk,x in [(a.skill,r['xp'])]+list(r['xp2'].items()):
        if x>0:
            L=level(st.xp.get(sk,0)); nxt=next((m for m in MILESTONES.get(sk,[99]) if m>L),None)
            if nxt: c(max(1.0,(X(nxt)-st.xp.get(sk,0))/x+1e-6),{'type':'level','skill':sk,'level':nxt})
    if a.mastery and r.get('mxp',0)>0:
        mm=MMILE.setdefault(a.skill,_mastery_milestones(a.skill)); ML=st.mlvl(a)
        nxt=next((m for m in mm if m>ML),None)
        if nxt: c(max(1.0,(X(nxt)-st.mxp.get(a.id,0))/r['mxp']+1e-6),{'type':'mastery','action':a.id,'level':nxt})
    if a.mastery and r.get('pool',0)>0 and NM.get(a.skill,0)>0:
        pc=poolcap(a.skill); f=st.pool.get(a.skill,0)/pc
        nxt=next((t for t in POOL_TH if t>f+1e-9),None)
        if nxt: c(max(1.0,(nxt*pc-st.pool.get(a.skill,0))/r['pool']+1e-6),{'type':'pool','skill':a.skill,'pct':round(nxt*100)})
    for i,q in r['items'].items():
        if q>0 and i in GEAR_ITEMS and st.items.get(i,0)<1-1e-9:
            c(max(1.0,(1-st.items.get(i,0))/q+1e-6),{'type':'item','item':i,'qty':1})
    fr=r.get('gp',0)+sum(q*sells(i) for i,q in r['items'].items() if q>0 and i!='ANY_ITEM')
    if fr>0:
        f0=funds(st,P.req); nxt=next((p for p in GPRICES if p>f0+1e-6),None)
        if nxt: c(max(1.0,(nxt-f0)/fr+1e-6),{'type':'funds','gp':nxt})
    for sk,x in [(a.skill,r['xp'])]+list(r['xp2'].items()):
        tgt=P.aug.xp.get(sk)
        if x>0 and tgt and st.xp.get(sk,0)<tgt: c(max(1.0,(tgt-st.xp.get(sk,0))/x+1e-6),{'type':'level','skill':sk,'level':level(tgt)})
    for i,q in r['items'].items():
        tgt=P.aug.items.get(i)
        if q>0 and tgt and st.items.get(i,0)<tgt: c(max(1.0,(tgt-st.items.get(i,0))/q+1e-6),{'type':'item','item':i,'qty':tgt})
    if r.get('gp',0)>0 and st.gp<P.aug.gp: c(max(1.0,(P.aug.gp-st.gp)/r['gp']+1e-6),{'type':'funds','gp':P.aug.gp})
    return out

def _names(a,opt,gs):
    """the two spellings in use: search (id + ' +' gear ids) and planner (repr + '+' gear short ids)"""
    return {f"{a.id} {opt[1]}"+(' +'+','.join(g['item'] for g in gs) if gs else ''),
            f"{a} {opt[1]}"+('+'+','.join(g['item'].split(':')[1] for g in gs) if gs else '')}
def _find_opt(P,name):
    if '#' in name.split(' ')[0]:                 # one of several recipes for the same product (improve.py numbers them)
        import improve
        k=name.split(' ')[0]; a=improve.tier(P.st,k[:-2] if k.endswith('#0') else k); rest=name[len(k):]; worn=set(rest.split(' +')[-1].split(',')) if ' +' in rest else set()
        for opt in P.options([a],every=True):
            gs=[g for g in opt[5] if g['item'] in worn]; ext=opt[2]+[m for g in gs for m in g['mods']]
            if a.id+rest in _names(a,opt,gs): return opt,finish_rates(a,rates(a,P.st,False,None,extra=ext,tablets=opt[3]),ext,opt[4]),gs
    for opt in P.options():
        a=opt[0]
        if not (name.startswith(a.id+' ') or name.startswith(repr(a)+' ')): continue
        v,r,gs=P.eval_opt(opt)
        if name in _names(a,opt,gs): return opt,r,gs
    # fallback: options() filters by LP value; try every combo of this action
    for a in CAT:
        if not (name.startswith(a.id+' ') or name.startswith(repr(a)+' ')): continue
        for cname,mods,fl,p,creqs in combos(a):
            opt=(a,cname,gmods_owned(a,P.st)+mods,fl,p,[g for g in GEAR if P.st.items.get(g['item'],0)>=1 and g in GEAR_REL[a] and reqs_met(g['reqs'],P.st) and not (g['slot']=='Gloves' and any(k[0]=='item' and k[1] in CB_GLOVES for k,_ in creqs))])
            v,r,gs=P.eval_opt(opt)
            if name in _names(a,opt,gs): return opt,r,gs
    # the plan says which pieces are worn; without LP prices eval_opt may choose others (money goals)
    worn=set(name.split(' +')[-1].split(',')) if ' +' in name else set()
    for opt in P.options([a for a in SIMACT if name.startswith(a.id+' ')],every=True):
        a=opt[0]; gs=[g for g in opt[5] if g['item'] in worn]; ext=opt[2]+[m for g in gs for m in g['mods']]
        if name in _names(a,opt,gs): return opt,finish_rates(a,rates(a,P.st,False,None,extra=ext,tablets=opt[3]),ext,opt[4]),gs
    raise KeyError('action not found while replaying: '+name)

def _sell_for(P,g): return _sell_until(P,gprice(g) or 0)
def _sell_until(P,pr):
    """sell sellable stock (never kept pieces) until GP reach pr"""
    sold=[]
    for i,q in sorted(P.st.items.items(),key=lambda z:sells(z[0])):
        if P.st.gp>=pr: break
        x=q-keepq(i,P.req)
        if x>1e-9 and sells(i)>0:
            x=min(x,(pr-P.st.gp)/sells(i)+1e-9); P.st.items[i]-=x; P.st.gp+=x*sells(i); sold.append((i,x))
    return sold

def _qty(q):
    """mean model: quantities are expected values; show a decimal where rounding would mislead"""
    return f"{q:.0f}" if q>=10 or abs(q-round(q))<0.05 else f"{q:.1f}"

def to_blocks(req,plan,st=None):
    P=Planner(req,(st or State()).copy()); P.duals={}; P.t=0.0; P.plan=[]
    for k,v in (('gown',set()),('marks',{}),('pets',set()),('owned_items',set())):
        if not hasattr(P.st,k): setattr(P.st,k,v)
    P.st.noshop=False
    raw=[]; t=0.0
    pend=[]
    for e in plan:
        if e[1]=='sell':                       # the search says what it sells before a purchase
            i,x=e[2],e[3]; P.st.items[i]=P.st.items.get(i,0)-x; P.st.gp+=x*sells(i); pend.append((i,x))
        elif e[1]=='buy':
            g=e[2]; ok=P.try_buy(g); sold=pend; pend=[]
            if not ok: sold=sold+_sell_for(P,g); ok=P.try_buy(g)
            raw.append({'kind':'buy','start_s':t,'dur_s':0.0,'buy':g,'sell':sold,'ok':bool(ok)})
        elif e[1]=='do':
            name,dt=e[2],e[3]
            if name.startswith('course'):          # agility: all built obstacles in turn
                import improve
                r=P.agility_option(); a=improve.COURSE; r['aps']=1.0; opt=(a,'',[],[],None,[]); gs=[]
            else: opt,r,gs=_find_opt(P,name); a=opt[0]
            cands=stop_candidates(P,a,r)
            why=[w for d,w in cands if abs(d-dt)<=max(1.0,1e-6*dt)] or [{'type':'time','seconds':dt}]
            if goal_done(req,P.st): why=[{'type':'goal'}]
            fg=[i for i in fights.worn(a,P.st)] if a.kind=='combat' else []; food=next((i for i,q in r['items'].items() if q<0 and i in CB.FOOD),None) if a.kind=='combat' else None
            P.apply(ACT1[r['per'][0][0].id] if r.get('per') else a,r,dt)
            made=[i for i,q in r['items'].items() if i in fights.EQ and q>0 and 1-1e-6<=P.st.items.get(i,0)<1+1e-3 and P.st.items.get(i,0)-q*dt<1-1e-6]
            if made and why[0]['type']=='time': why=[{'type':'item','item':made[0],'qty':1}]
            if len(e)>4 and e[4] is not None: why=[e[4]]                       # improve.py says why the block ends
            if goal_done(req,P.st): why=[{'type':'goal'}]
            raw.append({'kind':'do','start_s':t,'dur_s':dt,'skill':a.skill,'action':a.name,'action_id':a.id,
                        'variant':opt[1],'food':food,'gear':fg+[g['item'] for g in gs]+[i for i in CB_GLOVES if i.split(':')[1] in opt[1].split('+')],'potion':(opt[4] or {}).get('item'),
                        'tablets':[f['item'] for f in opt[3]],'until':why})
            t+=dt
    # merge consecutive segments of the same action/gear/potion/tablets
    blocks=[]
    if P.st.gp<req.gp<=funds(P.st,req)+1e-6:           # money goal: the stock is sold at the end
        raw.append({'kind':'sell','start_s':t,'dur_s':0.0,'sell':_sell_until(P,req.gp),'until':[{'type':'goal'}]})
    for b in raw:
        p=blocks[-1] if blocks else None
        if p and b['kind']=='do' and p['kind']=='do' and all(p[k]==b[k] for k in ('action_id','variant','gear','potion','tablets')) and bool(p['food'])==bool(b['food']):
            if b['food'] and b['food'] not in p['foods']: p['foods'].append(b['food'])      # the auto-eat mod takes the next food by itself
            p['via']=p.get('via',[])+p['until']; p['until']=b['until']; p['dur_s']+=b['dur_s']
        else:
            blocks.append(b)
            if b.get('food'): b['foods']=[b['food']]
    for n,b in enumerate(blocks,1): b['nr']=n
    return blocks

def cond_text(c):
    t=c['type']
    if t=='level': return f"{sname(c['skill'])} Level {c['level']}"
    if t=='mastery': return f"Mastery {ACT1[c['action']].name if c['action'] in ACT1 else c['action']} Level {c['level']}"
    if t=='pool': return f"{sname(c['skill'])} Mastery-Pool {c['pct']} %"
    if t=='item': return f"{_qty(c['qty'])}x {iname(c['item'])} im Lager"
    if t=='funds': return f"Geld (inkl. verkaufbarem Lager) {c['gp']:,.0f} GP".replace(',',"'")
    if t=='gp_empty': return 'kein GP mehr fuer Material'
    if t=='input_empty': return f"{iname(c['item'])} aufgebraucht"
    if t=='marks': return f"{_qty(c['qty'])} Marks {c['familiar'].split(':')[1]}"
    if t=='goal': return "Ziel erreicht"
    if t=='time': return f"nach {c['seconds']/60:.1f} Min."
    return str(c)
def hms(s): s=int(round(s)); return f"{s//3600}:{s%3600//60:02d}:{s%60:02d}"
def _act(b):
    if not b['action_id'].startswith('combat:'): return b['action']
    m,s=b['action_id'].split(':')[2:]; return f"Kampf gegen {CB.MON[b['action_id'].split(':',1)[1].rsplit(':',1)[0]]['name']} (Stil {s})"
def render(blocks):
    out=[]
    for b in blocks:
        if b['kind']=='buy':
            s=f"{b['nr']:>3}. [{hms(b['start_s'])}] Kaufen: {gname(b['buy'])}"
            sold=[(i,q) for i,q in b['sell'] if q>=0.5]
            if sold: s+="  (vorher verkaufen: "+", ".join(f"{_qty(q)}x {iname(i)}" for i,q in sold)+")"
            out.append(s)
        elif b['kind']=='sell':
            out.append(f"{b['nr']:>3}. [{hms(b['start_s'])}] Verkaufen: "+", ".join(f"{_qty(q)}x {iname(i)}" for i,q in b['sell'] if q>=0.5))
        else:
            extra=[]
            if b['gear']: extra.append("Ausrüstung: "+", ".join(iname(i) for i in b['gear']))
            if b.get('food'): extra.append("Essen: "+", ".join(iname(i) for i in b.get('foods',[b['food']])))
            elif b['action_id'].startswith('combat:'): extra.append('ohne Essen: Regeneration deckt den Schaden')
            if b['potion']: extra.append("Trank: "+iname(b['potion']))
            if b['tablets']: extra.append("Tablets: "+", ".join(iname(i) for i in b['tablets']))
            out.append(f"{b['nr']:>3}. [{hms(b['start_s'])}] {sname(b['skill'])}: {_act(b)}  bis {' / '.join(cond_text(c) for c in b['until'])}  (Timer {hms(b['dur_s'])})")
            for e in extra: out.append("       "+e)
            via=[]
            for c in b.get('via',[]):
                if c['type'] in ('time','funds') or c['type']=='mastery' and c['action'] in ACT1 and c['level'] not in big_mastery(ACT1[c['action']].skill): continue    # money stops are search-internal, not player milestones
                t=cond_text(c)
                if t not in via: via.append(t)
            if via: out.append("       unterwegs: "+", ".join(via))
    return "\n".join(out)

if __name__=='__main__':
    import sys
    from t_search import G as GOALS
    goal=sys.argv[1] if len(sys.argv)>1 else 'wc20'
    req=GOALS[goal]()
    h,p=plan(req)
    bl=to_blocks(req,p.plan)
    print(f"Plan {goal}: {h:.4f} h, {len(bl)} Blöcke\n"); print(render(bl))
    json.dump(bl,open(f'blocks_{goal}.json','w'),indent=1,default=str)
