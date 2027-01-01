"""p91o.py <js folder>: the style of fights for items, runs, GP and marks (`posture`) is asked for first in `fray`: it costs next to nothing when there is nothing to gain, and as one of twenty jobs of `strive` it had no turn in the first minute (5 runs of Water God Dungeon with the bow 15 h, with the sword 4 h)"""
import sys
J=sys.argv[1]; p='/tmp/m17/%s/search.js'%J; s=open(p).read()
a="W = [['restyle', 4], ['zeal', 2], ['armour', 3], ['campaign', 4], ['rival', 4], ['menus', 3], ['ration', 1]]"
assert s.count(a)==1, s.count(a)
s=s.replace(a,"W = [['posture', 2], ['restyle', 4], ['zeal', 2], ['armour', 3], ['campaign', 4], ['rival', 4], ['menus', 3], ['ration', 1]]",1)
open(p,'w').write(s); print('ok')
