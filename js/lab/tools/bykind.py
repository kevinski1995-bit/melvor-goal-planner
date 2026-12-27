#!/usr/bin/env python3
"""bykind.py <list log>: hours by kind of step and skill of the target; the fights one by one with MIN minutes"""
import sys,re,json,os
f=sys.argv[1]; S={}; F=[]; T=0
for l in open(f):
    m=re.match(r'(\d+) ([\d.]+) ([\d.]+)m (\S+) (\{.*?\})(.*)$',l)
    if not m: continue
    k,h,mn,a,c,g=m.groups(); mn=float(mn); T+=mn
    try: c=json.loads(c)
    except Exception: continue
    t=c.get('skill') or c.get('item') or c.get('mark') or c['t']
    kind='fight' if re.match('combat:|tasks:|dungeon:',a) else 'work'
    S.setdefault((kind,t if c['t'] in('xp','mastery') else c['t']),[0,0]); S[(kind,t if c['t'] in('xp','mastery') else c['t'])][0]+=mn; S[(kind,t if c['t'] in('xp','mastery') else c['t'])][1]+=1
    if kind=='fight' and mn>=float(os.environ.get('MIN','30')): F.append((k,h,mn,a,t,c.get('level') or c.get('qty')))
print('total %.1f h'%(T/60)); print('  '.join('%s/%s %.1f h (%d)'%(k[0],k[1],v[0]/60,v[1]) for k,v in sorted(S.items(),key=lambda z:-z[1][0]) if v[0]>30))
for x in F: print('   ',*x)
