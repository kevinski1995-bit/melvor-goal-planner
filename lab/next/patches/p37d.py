# p37d: derby: a list whose first fit took long gets its first moment, too (half a turn at least), or it is compared unfairly
import sys
D=sys.argv[1]; f=f'/tmp/m17/{D}/search.js' if '/' not in D else D+'/search.js'; s=open(f).read()
a="on(z, each - (Date.now() - t) / 1000, true)"
assert s.count(a)==1
s=s.replace(a,"on(z, Math.max(0.5 * each, each - (Date.now() - t) / 1000), true)")
open(f,'w').write(s)
