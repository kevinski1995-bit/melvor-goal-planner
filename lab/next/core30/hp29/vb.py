# vb.py <saved plan with blocks> [from h] [to h] [GEAR]: the steps as the mod shows them, one line each
import json,sys
d=json.load(open(sys.argv[1])); b=d['plan']['blocks']; a=float(sys.argv[2]) if len(sys.argv)>2 else 0; z=float(sys.argv[3]) if len(sys.argv)>3 else 1e9; G=len(sys.argv)>4
S=lambda s: str(s).split(':')[-1].replace('_',' ') if s is not None else '-'
def dur(s): s=int(round(s)); return f'{s//3600}h{s%3600//60:02d}' if s>=3600 else f'{s//60}m{s%60:02d}'
def cond(c):
    if not c: return ''
    t=c.get('t'); 
    if t=='level': return f"{S(c.get('skill'))} {c.get('level')}"
    if t=='mastery': return f"mastery {S(c.get('action'))} {c.get('level')}"
    if t in('item','have'): return f"{c.get('qty',c.get('n'))}x {S(c.get('item'))}"
    return ' '.join(f'{k}={S(v) if isinstance(v,str) else (round(v) if isinstance(v,float) else v)}' for k,v in c.items())
print('goals', [ (g.get('t'), S(g.get('skill') or g.get('item') or g.get('dungeon') or g.get('monster')), g.get('level') or g.get('qty') or g.get('xp')) for g in d['goals']], 'h', round(d['plan']['seconds']/3600,2))
for i,x in enumerate(b):
    t=x['t']/3600
    if t<a or t>z: continue
    r=f"{i:3d} {t:7.2f} {dur(x['dt']):>7} "
    if x['k']=='do':
        n=x.get('n') or 0
        r+=f"{S(x.get('skill'))[:9]:9} {S(x.get('act')):28} n={n:,.0f} "+(f"lv xp+{x.get('xp',0):,.0f} " if x.get('xp') else '')+'until '+cond(x.get('cond'))+(' MONEY' if x.get('money') else '')+(' pot '+S(x['pot']) if x.get('pot') and isinstance(x['pot'],str) else (' pot '+json.dumps(x['pot'])[:60] if x.get('pot') else ''))+(' tabs '+'+'.join(S(y if isinstance(y,str) else y[0] if isinstance(y,list) else y.get('item')) for y in x['tabs']) if x.get('tabs') else '')+(' cons '+','.join(S(y if isinstance(y,str) else y[0]) for y in x['cons']) if x.get('cons') else '')
        if G: r+=' gear '+','.join(S(y) for y in x.get('gear',[]))
        if x.get('sells'): r+=' sells '+','.join(S(y[0] if isinstance(y,list) else y) for y in x['sells'])[:80]
        if x.get('anew'): r+=' anew '+','.join(S(y) for y in x['anew'])[:80]
    else: r+=x['k']+' '+' '.join(S(y) if 'astro' not in str(y) else 'star '+':'.join(str(y).split(':')[-3:]) for y in (x.get('own') or []))+(f" x{x.get('n')}" if x.get('n') else '')+(' cost '+','.join(f'{S(c[0])} {c[1]:,}' for c in x['cost']) if x.get('cost') else '')+(f" gp {x.get('gp'):,}" if x.get('gp') else '')
    w=x.get('whyby'); r+=f" | aims {x.get('aims')} why {x.get('why')} {[S(y) for y in w] if w else ''}"
    print(r[:330])
