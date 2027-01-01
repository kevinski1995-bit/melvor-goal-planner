# p89p.py (search.js): 134: the moves for fights in the order of what they bring per second (measured in 28 runs, frsum.py): first the order of Attack, Strength and Defence (restyle: 14 % in a second for Defence 99 with Fletching 99, before it came after 41 s), then prayers and gear, then other foes
import sys
D = sys.argv[1]; p = D + '/search.js'; s = open(p).read()
a = "W = [['menus', 3], ['campaign', 4], ['rival', 4], ['restyle', 4], ['zeal', 2], ['ration', 1], ['armour', 3]]"
assert s.count(a) == 1, 'fray'
s = s.replace(a, "W = [['restyle', 4], ['zeal', 2], ['armour', 3], ['campaign', 4], ['rival', 4], ['menus', 3], ['ration', 1]]")
open(p, 'w').write(s)
