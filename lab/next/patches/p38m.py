# MODEL 19: plans that count on the rules of p34 (plain equipment without a slot after its last use, floors, limits of the pool); every stored plan was played with this core
import sys
f=sys.argv[1]+'/core.js'; s=open(f).read(); a="const MODEL = 18                                  // 18: "; assert s.count(a)==1
s=s.replace(a,"const MODEL = 19                                  // 19: equipment without a bonus that is quickly got again has no place in the bank after its last use, so a plan buys fewer slots; steps that leave a part of the stock for later ones; the pool pays a mastery up to a given level only. 18: "); open(f,'w').write(s)
