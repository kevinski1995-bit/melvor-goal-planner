# abcmp.py <dist tag in /tmp/hp29/ab>: each local run of this build beside the cloud runs of the same list and seed (all tags)
import re,glob,sys,os,collections
D=sys.argv[1]; C=collections.defaultdict(dict)
for f in glob.glob('/tmp/lg34/check-lg34-*.txt'):
    if int(f.split('-')[2])<66: continue
    for l in open(f,errors='replace'):
        m=re.search(r'ORDER (\S+) (\S+) (\d+) (\d+) (\d+) \| PLAN ([\d.]+) s done ([\d.]+) h',l)
        if m and m[5] in ('40','110'): C[(m[2],m[3],m[4])][m[1]+('' if m[5]=='40' else '/110')]=float(m[7])
for f in sorted(glob.glob('/tmp/hp29/ab/%s_*.log'%D)):
    m=re.match(r'%s_(.+)_(\d+)_(\d+)\.log'%re.escape(D),os.path.basename(f)); s=open(f,errors='replace').read(); d=re.findall(r'PLAN ([\d.]+) s (\S+) ([\d.]+) h',s)
    if not d: continue
    c=C.get((m[1],m[2],m[3]),{}); print('%-10s %-4s %s | first %6.1f h %5.1f s | %s %7.2f h | %s'%(m[1],m[2],m[3],float(d[0][2]),float(d[0][0]),d[-1][1],float(d[-1][2]),' '.join('%s %.1f'%(k,v) for k,v in sorted(c.items()))))
