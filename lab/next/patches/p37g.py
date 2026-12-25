# the event Impending Darkness is only known in one attack style: a style that is missing in the tables is no way for restyle
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read(); a="const y = to(g[k], b); if (!this.act(y)) continue"; print(s.count(a)); assert s.count(a)==1
s=s.replace(a,"const y = to(g[k], b); if (!this.T.tiers[y] || !this.act(y)) continue"); open(f,'w').write(s)
