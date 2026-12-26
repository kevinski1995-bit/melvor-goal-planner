# gapworst.py <folder> <tag-cmd> [lines]: games in which the quick searches end far above the best plan known
import glob,re,sys
r=[]
for f in glob.glob(f'{sys.argv[1]}/check-{sys.argv[2]}-*.txt'):
    for l in open(f,errors='ignore'):
        if l.startswith('GAP'):
            p=l.split(' | '); v=[float(re.match(r'([\d.]+) h',x).group(1)) for x in p[3:6]]
            if min(v)>0: b=min(v); r.append((sum(v[:2])/2/b-1,p[1],p[2],v))
r.sort(reverse=True)
for x in r[:int(sys.argv[3]) if len(sys.argv)>3 else 20]: print(f'{100*x[0]:.1f} %',x[1],'|',x[2][:120],x[3])
