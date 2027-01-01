"""hopx.py <folder,prefix> <kind ''|*|!|*!> [n]: the longest games of one kind (hops.py shows all kinds together)"""
import sys,os,re
d,p=sys.argv[1].split(','); kind=sys.argv[2]; n=int(sys.argv[3]) if len(sys.argv)>3 else 10; W=[]
for f in sorted(os.listdir(d)):
    if not f.startswith(p): continue
    name='?'
    for l in open(f'{d}/{f}',errors='replace'):
        if l.startswith('HOP'): name=' '.join(l.split()[1:4])
        elif l.startswith('g') and ' | ' in l and ' first ' in l:
            for m in re.finditer(r'(in )?(\d+)(\*?!?)(?: slots [\d>]+)?: (\d+(?:\.\d+)?) -> (\d+(?:\.\d+)?)',l):
                a,b=float(m.group(4)),float(m.group(5))
                if m.group(3)==kind: W.append((100*(b/a-1) if a else 0,b-a,name,(m.group(1) or '')+m.group(2),a,b,f))
for z in sorted(W,reverse=True)[:n]: print('%+.1f %% %+.1f h'%z[:2],z[2],'step',z[3],z[4],'->',z[5],z[6])
