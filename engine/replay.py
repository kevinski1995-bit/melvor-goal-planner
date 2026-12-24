"""Independent check: replays every plan of the JavaScript planner (runs/plans/*.json) block by block with the Python engine,
and marks the plan (py_ok, py_s, py_checked = time of the plan). Only plans without fights: js/plan_check.js compares those with the game engine. python3 replay.py [goal ...]"""
import sys, os, json, glob, time
import multiprocessing as mp
D=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'runs','plans')
def work(g):
    from t_search import G
    import blocks
    p=os.path.join(D,g+'.json'); d=json.load(open(p,encoding='utf8'))
    if 'events' not in d or d.get('py_checked')==d['seconds'] or g not in G or any(len(x)>4 or len(x)>1 and str(x[1]).startswith('combat:') for x in d['genes']): return None   # fights: js/plan_check.js
    try:
        bl=blocks.to_blocks(G[g](),[tuple(e) for e in d['events']]); T=sum(b['dur_s'] for b in bl); bad=[b.get('nr') for b in bl if not b.get('ok',True)]; ok=abs(T-d['seconds'])<=2+1e-3*d['seconds'] and not bad; note='' if ok else f'{T:.0f} s instead of {d["seconds"]:.0f} s, blocks {bad[:5]}'
    except Exception as e: ok=False; T=0; note=repr(e)[:200]
    now=json.load(open(p,encoding='utf8'))
    if now['seconds']==d['seconds']:
        now.update(py_ok=ok,py_s=T,py_checked=d['seconds'],py_note=note)
        with open(p+'.tmpr','w',encoding='utf8') as f: json.dump(now,f)
        os.replace(p+'.tmpr',p)
    return g,ok,note
if __name__=='__main__':
    G=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../js/lib.json'))); lib={'item_'+x.split(':',1)[1] for x in G['items']}      # the library is not replayed here
    L=sys.argv[1:] or [g for g in (os.path.basename(f)[:-5] for f in sorted(glob.glob(D+'/*.json'))) if g not in lib and not g.startswith(('mast_','own_'))]
    n=b=0
    with mp.Pool(2) as P:
        for r in P.imap_unordered(work,L):
            if r: n+=1; b+=not r[1]; r[1] or print(r[0],r[2],flush=True)
    print(n,'replayed,',b,'differ')
