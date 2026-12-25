# p25s.py <js dir with p25r>: a repair that stays close to the old plan may use the prices of the time where something is missing
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
x="this.close = !!pl.from && !fresh;"; assert s.count(x)==1
s=s.replace(x,"this.close = !!pl.from && (!fresh || !!fresh.close);")
open(D+'/planner.js','w').write(s)
