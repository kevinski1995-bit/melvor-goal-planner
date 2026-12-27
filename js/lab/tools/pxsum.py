import re,sys,glob
r=[]; bad=0; n=0; fail=[]
for f in glob.glob(sys.argv[1]):
    for l in open(f):
        m=re.match(r'(\S+) plays ([\d.]+) -> ([\d.]+)',l)
        if m: n+=1; a,b=float(m[2])/3600,float(m[3])/3600; r.append((b/a-1,m[1],a,b,'')); continue
        m=re.match(r'(\S+) ([\d.]+) does not play: (.*?)\s+-> (\S+)',l)
        if m:
            bad+=1
            if m[4]=='fails': fail.append(m[1]+' ('+m[3]+')'); continue
            a,b=float(m[2]),float(m[4]); r.append((b/a-1 if a else 0,m[1],a,b,m[3]))
print('changed',n,'mended',bad,'fails',len(fail),fail[:20]); r.sort(reverse=True)
for x in r[:int(sys.argv[2])]: print(f'{100*x[0]:+7.1f} % {x[1]:45s} {x[2]:8.2f} -> {x[3]:8.2f} {x[4]}')
print('shorter:'); 
for x in r[-8:]: print(f'{100*x[0]:+7.2f} % {x[1]:45s} {x[2]:8.2f} -> {x[3]:8.2f} {x[4]}')
print('over 1 %:',sum(x[0]>0.01 for x in r),'over 5 %:',sum(x[0]>0.05 for x in r))
