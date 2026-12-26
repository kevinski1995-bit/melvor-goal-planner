# p39s.py <js folder>: a purchase takes one second however many pieces it brings, so the time of material that is bought with other bought material (Green Dragonhide = Leather + GP) counts nothing per piece in the wages of the money methods
import sys
p=sys.argv[1]+'/planner.js'; s=open(p).read()
a="let t = 1, g = gp; for (const [j, x] of l) { const y = need(j, d + 1);"
b="let t = 0, g = gp; for (const [j, x] of l) { const y = need(j, d + 1);"
assert s.count(a)==1; s=s.replace(a,b); open(p,'w').write(s)
