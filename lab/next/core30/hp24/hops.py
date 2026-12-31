"""hops.py <folder,prefix>: games of the cloud (HOPnn lines): mean change of a plan made anew after each kind of hop (nothing by chance; * chance; ! something else done), the longest ones, crashes, bad and first plan"""
import sys,os,re,collections
d,p=sys.argv[1].split(','); K=collections.defaultdict(list); W=[]; n=0; slow=[]; bad=0; errs=[]; anew=[]
for f in sorted(os.listdir(d)):
    if not f.startswith(p): continue
    name='?'
    for l in open(f'{d}/{f}',errors='replace'):
        if l.startswith('HOP'): name=' '.join(l.split()[1:4]); n+=1
        elif l.startswith('g') and ' | ' in l and ' first ' in l:
            for m in re.finditer(r'(?:in )?(\d+)(\*?!?)(?: slots [\d>]+)?: (\d+(?:\.\d+)?) -> (\d+(?:\.\d+)?)',l):
                a,b=float(m.group(3)),float(m.group(4)); K[m.group(2)].append((b-a)/max(a,1e-9)*100 if a>1 else 0); W.append((b-a,100*(b/a-1) if a else 0,m.group(2),name,m.group(1),a,b))
        elif l.startswith('games '):
            m=re.search(r'bad (\d+)',l); bad+=int(m.group(1)); m=re.search(r'slowest first plan ([\d.]+) s, anew ([\d.]+)',l); slow.append((float(m.group(1)),name)); anew.append((float(m.group(2)),name))
        if re.search(r'rror|rash|no plan',l): errs.append((name,l.strip()[:160]))
print(n,'games, bad',bad,'errors',len(errs))
for k,v in K.items(): print(repr(k),len(v),'mean %.2f %%'%(sum(v)/len(v)),'over 1 %%: %d, over 5 %%: %d'%(sum(x>1 for x in v),sum(x>5 for x in v)))
for z in sorted(W,key=lambda z:-z[1])[:12]: print('%+.1f h %+.1f %% %s'%z[:3],z[3],'step',z[4],z[5],'->',z[6])
print('slowest first',sorted(slow,reverse=True)[:5],'anew',sorted(anew,reverse=True)[:5])
for e in errs[:8]: print(e)
