import json,sys
# steps4.py <file> <n> [from]: steps with their goals
d=json.load(open(sys.argv[1])); n=int(sys.argv[2]); a=int(sys.argv[3]) if len(sys.argv)>3 else 0
S=lambda x:str(x).split(':')[-1].strip("']")
for k,b in enumerate(d['blocks'][a:a+n],a):
    c=b.get('cond') or {}
    if b.get('slots'): print(k,'%.2fh'%(b['t']/3600),'SLOTS',b['slots'],'gp',b.get('gp')); continue
    if b.get('k')=='buy': print(k,'%.2fh'%(b['t']/3600),'BUY',S(b.get('own')),b.get('gp'),[(S(i),round(q)) for i,q in b.get('cost') or []][:4]); continue
    print(k,'%.2fh'%(b['t']/3600),'%.0fm'%(b['dt']/60),S(b.get('act')),'|',c.get('t'),S(c.get('item') or c.get('skill') or c.get('mastery') or ''),round(c.get('qty') or c.get('level') or c.get('xp') or c.get('gp') or 0),'money' if b.get('money') else '','stock' if b.get('stock') else '',' '.join(S(g) for g in (b.get('gear') or [])[:4]), 'pot '+S(b['pot']) if b.get('pot') else '',' '.join(S(t) for t in b.get('tabs') or []))
