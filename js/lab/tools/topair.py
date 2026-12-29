# python3 topair.py <game> <name> <plan a .json> <plan b .json> <out>: two plans saved by trace2.js (OUT=) as a PAIR line for pairby.js, pairshow.js, pairstrive2.js; the shorter one is `good`
import sys,json,gzip,base64
g,name,a,b,o=sys.argv[1:6]; A=json.load(open(a)); B=json.load(open(b))
if A['seconds']>B['seconds']: A,B=B,A
D={'g':g,'state':A['state'],'goals':A['goals'],'pools':A.get('pools'),'good':A['new'],'bad':B['new'],'loot':[A.get('loot'),B.get('loot')],'over':[0,100*(B['seconds']/A['seconds']-1)]}
open(o,'w').write('GAP 0 %.1f %% | %s %s | %.2f h | %.2f h\nPAIR %s\n'%(D['over'][1],g,name,A['seconds']/3600,B['seconds']/3600,base64.b64encode(gzip.compress(json.dumps(D).encode())).decode())); print(g,'%.2f %.2f h'%(A['seconds']/3600,B['seconds']/3600))
