# p30e.py <js folder>: charge stones are used up by the Crown of Rhaelyx, so none of them is ever too many (they were sold above the first one)
import sys
f=sys.argv[1]+'/core.js'; s=open(f).read()
a="    for (const e of T.eq) if (e.slot === 'Quiver' || e.thrown || e.slot === 'Consumable') all(e.i);"; assert s.count(a)==1
s=s.replace(a,"    all(T.charge); for (const e of T.eq) if (e.slot === 'Quiver' || e.thrown || e.slot === 'Consumable') all(e.i);"); open(f,'w').write(s)
