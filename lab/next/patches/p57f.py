#!/usr/bin/env python3
"""p57f: no weapon at all is worth anything against that monster: the search for gear went on with an empty hand and asked it whether it holds a two-handed one (arms.js, found by the search in the cloud on item_Burning_Madness_Gloves). There is no outfit then"""
import sys
f=sys.argv[1].rstrip('/')+'/arms.js'; s=open(f).read(); a="else P.delete('Shield') } }\n          for (const [s, l] of G.slots) {"; assert s.count(a)==1,s.count(a)
open(f,'w').write(s.replace(a,"else P.delete('Shield') } } if (!W) return null\n          for (const [s, l] of G.slots) {"))
