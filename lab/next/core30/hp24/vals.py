import sys,re,glob
D,pat,cases=sys.argv[1],sys.argv[2],sys.argv[3].split(',')
T={}
for f in glob.glob(D+'/'+pat+'*'):
    for l in open(f,errors='replace'):
        if not l.startswith('ORDER'): continue
        h=l.split('|')[0].split(); m=re.search(r'ORD ([\d.]+) h',l)
        if m: T.setdefault(' '.join(h[2:4]),{}).setdefault(h[1],{})[h[4]]=float(m[1])
for c in cases:
    print(c)
    for t in sorted(T.get(c,{})): print('  ',t,' '.join('%s:%.0f'%(s[-1],v) for s,v in sorted(T[c][t].items())))
