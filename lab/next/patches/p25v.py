# p25v.py <js dir with p25u>: P.gentle: a plan without the one it comes from (the rest of a running plan) is mended the same careful way
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
x="this.berth = this.berths(pl); this.close = !!pl.from && (!fresh || !!fresh.close);"; assert s.count(x)==1
s=s.replace(x,"this.berth = this.berths(pl); if (this.gentle && !pl.from) this.berth = Math.min(this.berth, 3600); this.close = !!this.gentle || !!pl.from && (!fresh || !!fresh.close);")
open(D+'/planner.js','w').write(s)
