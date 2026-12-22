"""Independent check: replays every plan of the JavaScript planner (runs/plans/*.json) block by block with the Python engine,
writes the readable <goal>.txt and marks the plan (replay_ok, replay_s, checked = time of the plan). python3 replay.py [goal ...]"""
import sys, os, json, glob, time
import multiprocessing as mp
D=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'runs','plans')
def work(g):
    from t_search import G
    import blocks
    p=os.path.join(D,g+'.json'); d=json.load(open(p,encoding='utf8'))
    if 'events' not in d or d.get('checked')==d['seconds'] or g not in G: return None
    try:
        bl=blocks.to_blocks(G[g](),[tuple(e) for e in d['events']]); T=sum(b['dur_s'] for b in bl); bad=[b.get('nr') for b in bl if not b.get('ok',True)]; ok=abs(T-d['seconds'])<=2+1e-3*d['seconds'] and not bad; note='' if ok else f'{T:.0f} s instead of {d["seconds"]:.0f} s, blocks {bad[:5]}'
        with open(p[:-4]+'txt','w',encoding='utf8') as f: f.write(f"Plan {g}: {blocks.hms(d['seconds'])}, {len(bl)} Bloecke\n{'' if ok else 'ACHTUNG: Nachspielen weicht ab: '+note}\n{blocks.render(bl)}\n")
    except Exception as e: ok=False; T=0; note=repr(e)[:200]
    now=json.load(open(p,encoding='utf8'))
    if now['seconds']==d['seconds']:
        now.update(replay_ok=ok,replay_s=T,checked=d['seconds'],note=note)
        with open(p+'.tmpr','w',encoding='utf8') as f: json.dump(now,f)
        os.replace(p+'.tmpr',p)
    return g,ok,note
if __name__=='__main__':
    L=sys.argv[1:] or [os.path.basename(f)[:-5] for f in sorted(glob.glob(D+'/*.json'))]
    n=b=0
    with mp.Pool(2) as P:
        for r in P.imap_unordered(work,L):
            if r: n+=1; b+=not r[1]; r[1] or print(r[0],r[2],flush=True)
    print(n,'replayed,',b,'differ')
