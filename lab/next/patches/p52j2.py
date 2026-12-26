#!/usr/bin/env python3
# p52j2: the passes for the fights: new gear (armour) right after the foes of all long fights together (campaign). It brought 5.6 % in 2.4 s for the Elder Crown, but came last of the seven, 25 s after the start
import sys
d=sys.argv[1]; p=d+'/search.js'; s=open(p).read()
a="W = [['menus', 3], ['campaign', 4], ['rival', 4], ['restyle', 4], ['zeal', 2], ['ration', 1], ['armour', 3]]"
assert s.count(a)==1
s=s.replace(a,"W = [['menus', 3], ['campaign', 4], ['armour', 3], ['rival', 4], ['restyle', 4], ['zeal', 2], ['ration', 1]]"); open(p,'w').write(s)
