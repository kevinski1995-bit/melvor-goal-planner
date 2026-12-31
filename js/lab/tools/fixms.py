# the test's farm after a cut: a herb whose mastery has reached 99 grows a tenth quicker (as the game reports it)
import glob
A="mxp: Math.floor(x), yield: g.yield * shape(lv(x)) / shape(M0) }"
B="mxp: Math.floor(x), ms: g.ms * (lv(x) >= 99 && M0 < 99 ? 0.9 : 1), yield: g.yield * shape(lv(x)) / shape(M0) }"
for f in sorted(glob.glob('/tmp/m17/logic*.js')):
    s=open(f).read(); n=s.count(A)
    if n: open(f,'w').write(s.replace(A,B))
    print(f.split('/')[-1],n)
