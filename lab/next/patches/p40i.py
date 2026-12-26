# p40i: small steps of training that also earn ('sec', own flag) go like those for money: up to 4 minutes (they were left from one minute on)
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
a="if (d < (gp ? 2 : 0.5) * small) { let n = cash.length - 1"; b="if (d < 2 * small) { let n = cash.length - 1"
assert s.count(a)==1; s=s.replace(a,b); open(f,'w').write(s); print('ok')
