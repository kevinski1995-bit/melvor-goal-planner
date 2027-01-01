# bestgap.py: for the lists of onmsg: the best length ever seen in the cloud results (ORDER and ONRUN lines of all versions), and how far the runs of the newest versions are from it after 120, 310 and 750 s
import re,glob,collections,sys
B=collections.defaultdict(lambda:(1e9,'')); R={}
for f in glob.glob('/tmp/lg34/check-lg34-*.txt'):
    c=f.split('-')[2]
    for l in open(f,errors='replace'):
        m=re.search(r'ORDER (\S+) (\S+) (\d+) (\d+) (\d+) \| PLAN ([\d.]+) s done ([\d.]+) h',l)
        if m:
            k=(m[2],int(m[3])); T=float(m[7])
            if T<B[k][0]: B[k]=(T,m[1]+' '+c)
            continue
        if re.match(r'ONRUN \S+ \S+ \d+ ',l):
            h,_,t=l.partition(' | '); w=h.split(); k=(w[2],int(w[3])); L=[(float(x.split(':')[0]),float(x.split(':')[1])) for x in t.split() if re.match(r'^[\d.]+:[\d.]+$',x)]
            if not L: continue
            T=L[-1][1]
            if T<B[k][0]: B[k]=(T,w[1]+' '+c)
            R[(w[1],)+k]=L
def at(L,s):
    v=[T for t,T in L if t<=s]; return v[-1] if v else None
for tag in sys.argv[1:]:
    ks=[k for k in R if k[0]==tag]
    for s in (45,120,310,750):
        D=[(at(R[k],s)/B[k[1:]][0]-1)*100 for k in ks if at(R[k],s)]
        if D: D.sort(); print(tag,s,'s:',len(D),'lists, over the best ever: mean %.2f %%, median %.2f, worst %.1f'%(sum(D)/len(D),D[len(D)//2],D[-1]))
    S_=int(__import__('os').environ.get('AT','750')); L=sorted(((at(R[k],S_)/B[k[1:]][0]-1)*100,k[1:],at(R[k],S_),B[k[1:]]) for k in ks if at(R[k],S_)); print('   ',' | '.join('%s %d %.0f>%.0f %.1f%% (%s)'%(k[0],k[1],T,b[0],d,b[1]) for d,k,T,b in L[::-1][:int(__import__('os').environ.get('N','14'))]))
