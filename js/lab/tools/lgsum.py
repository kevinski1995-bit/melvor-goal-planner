#!/usr/bin/env python3
"""lgsum.py <dirs or patterns of the status files, with commas>: runs of a shared comparison (labels old/bank/chap + letter of the case file), against 'old' of the same letter, case and seed"""
import re,sys,glob,collections
R={}; bad=[]; crash=[]
for f in [x for d in sys.argv[1].split(',') for x in glob.glob(d if '*' in d else d+'/check-*.txt')]:
    cur=None; buf=collections.defaultdict(list)
    for l in open(f,errors='replace'):
        m=re.match(r'(old|bank|chap|fix|tab|sol|new|bax|bay|baz|ups|own|grp|rel|hot|qik|bob|tid|avo|mak|gem|aim|tem|pst|bst|bid|crb|non|nox|noh|zap|tbf|tce|tcf|tcg|tch)([a-z]) s(\d+) \| (.*)',l)
        if not m: continue
        lab,let,seed,rest=m[1],m[2],int(m[3]),m[4]
        k=(lab,let,seed)
        if rest.startswith('STAGES'): buf[k].append(rest)
        g=re.match(r'g(\d+) ',rest)
        if g and ' first' in rest and buf[k]:
            st=buf[k].pop(0); z=re.findall(r'([\d.]+) s (first|better|done) ([\d.]+)',st)
            if z: R[(lab,let,int(g[1]),seed)]=(float(z[0][0]),float(z[0][2]),float(z[-1][2]),(re.search(r'first slots (\S+)',rest) or [0,'-'])[1])
        if 'BAD' in rest: bad.append((k,rest[:160]))
        if 'rror' in rest or 'crash' in rest: crash.append((k,rest[:160]))
print(len(R),'runs',len(bad),'bad',len(crash),'crash'); 
for b in (bad+crash)[:8]: print('  ',b)
det='-v' in sys.argv
BASE=__import__('os').environ.get('BASE','old')
for new in [x for x in ('bank','chap','fix','tab','sol','new','bax','bay','baz','ups','own','grp','rel','hot','qik','bob','tid','avo','mak','gem','aim','tem','pst','bst','bid','crb','non','nox','noh','zap','tbf','tce','tcf','tcg','tch') if x!=BASE and any(k[0]==x for k in R)]:
    print('==',new,'against',BASE); allv=[]
    for let in sorted({k[1] for k in R}):
        per=collections.defaultdict(list)
        for (lab,l,c,s),v in R.items():
            if lab==new and l==let and (BASE,l,c,s) in R: o=R[(BASE,l,c,s)]; per[c].append((s,(v[2]/o[2]-1)*100,(v[1]/o[1]-1)*100,v[0]-o[0],o,v))
        if not per: continue
        m=[sum(x[1] for x in v)/len(v) for v in per.values()]; m1=[sum(x[2] for x in v)/len(v) for v in per.values()]; dt=[x[3] for v in per.values() for x in v]; allv+=m
        print(f' {let}: {len(per)} cases {sum(map(len,per.values()))} pairs | end {sum(m)/len(m):+.2f} % first plan {sum(m1)/len(m1):+.2f} % first plan later by {sum(dt)/len(dt):+.1f} s (max {max(dt):+.1f})')
        if det:
            for c in sorted(per): v=per[c]; print(f'     {let}{c}: '+' '.join('%+.1f'%x[1] for x in sorted(v))+f' | mean {sum(x[1] for x in v)/len(v):+.2f} % ({sum(x[4][2] for x in v)/len(v):.1f} > {sum(x[5][2] for x in v)/len(v):.1f} h) slots {v[0][4][3]} > {v[0][5][3]}')
    if allv: print(f'  all cases: {sum(allv)/len(allv):+.2f} % of {len(allv)}, better {sum(x<-0.3 for x in allv)}, worse {sum(x>0.3 for x in allv)}')
