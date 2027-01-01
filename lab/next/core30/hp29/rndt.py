# rndt.py <folder> <cmd> <tag> <index,...>: how the plan of these runs fell with time (ORDER lines of ordrun.sh)
import sys,glob,re
F,cmd,tag=sys.argv[1:4]; want=set(sys.argv[4].split(',')) if len(sys.argv)>4 else None
for f in sorted(glob.glob(F+'/check-*-'+cmd+'-*.txt')):
    for l in open(f,errors='replace'):
        m=re.search(r'ORDER '+re.escape(tag)+r' (\S+) (\d+) (\d+) (\d+)',l)
        if not m or want and m.group(2) not in want: continue
        t=l.rsplit('|',1)[-1] if '|' in l else ''
        p=re.findall(r'([\d.]+):([\d.]+)',l)
        q=[(float(a),float(b)) for a,b in p if 0<float(a)<4000 and float(b)>0]
        print(m.group(2),m.group(3),' '.join(f'{a:g}:{b:g}' for a,b in q)[:400])
