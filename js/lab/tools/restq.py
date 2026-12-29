# restq.py <queue in> <status folder> <tag-cmd> <queue out> [parts]: the lines of a list whose part is already finished become `true` (one line per part)
import sys,re,glob,os
q,st,tag,out=sys.argv[1:5]; n=int(sys.argv[5]) if len(sys.argv)>5 else 360
l=[x for x in open(q).read().split('\n') if x.strip() and x[0]!='#']; done=set(int(re.search(r'-(\d+)\.txt$',f).group(1)) for f in glob.glob(f'{st}/check-{tag}-*.txt'))
r=['true' if i%n in done else x for i,x in enumerate(l)]; open(out,'w').write('\n'.join(r)+'\n'); print(len(l),'lines',sum(x=='true' for x in r),'done')
