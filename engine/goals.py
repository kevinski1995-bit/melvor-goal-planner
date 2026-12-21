"""Goal compiler: every goal type of the planner maps to ONE common requirement form.
New goal types only need a compile function here; bound + planner stay unchanged."""
from model import *
class Req:
    def __init__(s): s.items={}; s.gp=0.0; s.xp={}; s.mxp={}; s.pool={}; s.purchases=[]; s.unsupported=[]; s.label=''
    def add_item(s,i,q): s.items[i]=s.items.get(i,0)+q
    def add_xp(s,sk,x): s.xp[sk]=max(s.xp.get(sk,0),x)
    def __repr__(s): return f"Req({s.label}: items={len(s.items)} gp={s.gp:.0f} xp={len(s.xp)} mxp={len(s.mxp)} pool={len(s.pool)} buys={s.purchases} unsupported={s.unsupported})"
def _purchase(r,pid,seen):
    if pid in seen: return
    seen.add(pid); p=SHOP[pid]
    for u in p.get('unlockRequirements',[])+p.get('purchaseRequirements',[]):
        if u['type']=='ShopPurchase': _purchase(r,u['purchaseID'],seen)
        elif u['type']=='SkillLevel': r.add_xp(u['skillID'],X(u['level']))
        else: r.unsupported.append(u['type']+':'+str(u.get('dungeonID',u)))
    for c in p['cost'].get('currencies',[]):
        if c['currency']=='melvorD:GP' and c['type']=='Fixed': r.gp+=c['cost']
        elif c['type']!='Fixed': r.unsupported.append('cost:'+c['type'])
        else: r.unsupported.append('currency:'+c['currency'])
    for c in p['cost'].get('items',[]): r.add_item(c['id'],c['quantity'])
    r.purchases.append(pid)
def bank_slot_cost(have,target):
    c=0
    for i in range(have,target):
        n=math.floor((2654570*(50*(i+2)))/math.pow(142015,163/(120+i+2))); c+=min(n,5000000)
    return c
# ---------------- goal types (subset of the list; combat/expansion ones flagged) -------------
def g_item(item,qty): r=Req(); r.label=f'{qty}x {item}'; r.add_item(item,qty); return r
def g_gp(qty): r=Req(); r.label=f'{qty} GP'; r.gp=qty; return r
def g_level(skill,L): r=Req(); r.label=f'{skill} {L}'; r.add_xp(skill,X(L)); return r
def g_mastery(action_id,L):
    a=next(x for x in ACTIONS if x.id==action_id); r=Req(); r.label=f'Mastery {a} {L}'
    r.mxp[a.id]=X(L); r.add_xp(a.skill,X(a.level)); return r
def g_pool(skill,pct): r=Req(); r.label=f'Pool {skill} {pct}%'; r.pool[skill]=poolcap(skill)*pct/100; return r
def g_shop(pid): r=Req(); r.label='Shop '+pid; _purchase(r,pid,set()); return r
def g_bank(have,target): r=Req(); r.label=f'Bank {have}->{target}'; r.gp=bank_slot_cost(have,target); return r
def g_agility(obst_id):
    o=next(x for x in ACTIONS if x.id==obst_id); r=Req(); r.label='Agility '+o.name
    slots=SK['melvorD:Agility']['courses'][0]['obstacleSlots']; L=slots[o.extra['category']]['level']
    r.add_xp('melvorD:Agility',X(min(L,99)))
    for c in o.extra['cost']: r.add_item(c['id'],c['quantity'])
    gc=o.extra['gpCost']; r.gp+=gc if isinstance(gc,(int,float)) else 0
    return r
def g_township_task(tid):
    t=next(x for x in SK['melvorD:Township']['tasks'] if x['id']==tid); r=Req(); r.label='Township '+tid
    for g in t['goals'].get('items',[]): r.add_item(g['id'],g['quantity'])
    for g in t['goals'].get('skillXP',[]): r.add_xp(g['id'],g['quantity'])   # task XP counts from accept; v0: absolute
    for k in t['goals']:
        if k not in('items','skillXP'): r.unsupported.append('township:'+k)
    return r
def g_all99(with_mastery=False):
    r=Req(); r.label='Alle Skills 99'+(' + Masteries' if with_mastery else '')
    for s in SKILLS: r.add_xp(s,X(99))
    if with_mastery:
        for s in SKILLS:
            for a in mastery_actions(s): r.mxp[a.id]=X(99)
    r.unsupported.append('combat skills (Attack..Slayer, Prayer) need combat model')
    return r
def merge(*rs):
    r=Req(); r.label=' + '.join(x.label for x in rs)
    for x in rs:
        for i,q in x.items.items(): r.add_item(i,q)
        r.gp+=x.gp
        for k,v in x.xp.items(): r.add_xp(k,v)
        for k,v in x.mxp.items(): r.mxp[k]=max(r.mxp.get(k,0),v)
        for k,v in x.pool.items(): r.pool[k]=max(r.pool.get(k,0),v)
        r.purchases+=x.purchases; r.unsupported+=x.unsupported
    return r
