# p39u.py <js folder>: a block for experience that uses tablets or potions may work for money, too (what it makes is new, and it uses up the same tablets as before). Only a block that has to leave some of its supplies for later ones (b) may not: blocks that earn do not look at that
import sys
p=sys.argv[1]+'/planner.js'; s=open(p).read()
a="&& !this.supplies(this.act(x.a), x.c || 0).some(i => !this.glove.has(i)) }"
assert s.count(a)==1
s=s.replace(a,"&& !(x.b && x.b.length) }"); open(p,'w').write(s)
