# p44g: the boosts that come by themselves have one layout too
import sys
d=sys.argv[1]; p=d+'/core.js'; s=open(p,encoding='utf8').read()
a="T.boosts = even(T.boosts); const k"; assert s.count(a)==1; s=s.replace(a,"T.boosts = even(T.boosts); if (T.auto) T.auto = even(T.auto); const k"); open(p,'w',encoding='utf8').write(s)
