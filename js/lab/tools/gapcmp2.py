# gapcmp.py <folder old> <tag-cmd old> <folder new> <tag-cmd new>: the quick searches of two builds on the same games against the best plan known of each game
import glob,re,sys,statistics as S
def rd(d,t):
    r={}
    for f in glob.glob(f'{d}/check-{t}-*.txt'):
        for l in open(f,errors='ignore'):
            if l.startswith('GAP'):
                p=l.split(' | '); g=p[1].split()[0]; r[g]=(p[1],p[2],[float(re.match(r'([\d.]+) h',x).group(1)) for x in p[3:6]],[float(x) for x in re.findall(r'([\d.]+) s',next(x for x in p if x.startswith('first')))])
    return r
a=rd(*sys.argv[1:3]); b=rd(*sys.argv[3:5]); q=lambda l,p: sorted(l)[min(len(l)-1,int(p*len(l)))]; A=[];B=[];rows=[];FA=[];FB=[];A2=[];B2=[]
for g in sorted(set(a)&set(b),key=lambda x:int(x[1:])):
    x,y=a[g],b[g]
    if min(x[2]+y[2])<=0: continue
    best=min(x[2]+y[2]); p=[(v/best-1)*100 for v in x[2][:2]]; r=[(v/best-1)*100 for v in y[2]]; A+=p; B+=r; A2.append(min(p)); B2.append(min(r[:2])); FA+=x[3][:2]; FB+=y[3]; rows.append((S.mean(r)-S.mean(p),g,x[1],x[2],y[2]))
for n,l in (('old',A),('new',B),('old, better of two',A2),('new, better of two',B2)): print(n,len(l),'mean %.2f median %.2f 75%% %.2f 90%% %.2f max %.1f'%(S.mean(l),S.median(l),q(l,.75),q(l,.9),max(l)))
print('first plan old median %.1f 90%% %.1f, new %.1f %.1f'%(S.median(FA),q(FA,.9),S.median(FB),q(FB,.9)))
rows.sort(); n=int(sys.argv[5]) if len(sys.argv)>5 else 8
for r in rows[:n]+rows[-n:]: print('%+.1f'%r[0],r[1],r[2][:90],[round(v,1) for v in r[3]],'->',[round(v,1) for v in r[4]])
