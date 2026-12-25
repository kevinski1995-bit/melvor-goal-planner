# p30a.py <js dir>: quest (gear and upgrades from places that are closed) as a kind of work of grind
import sys
d = sys.argv[1] + '/'; f = d + 'search.js'; s = open(f).read(); b = open('/tmp/m17/quest_block2.js').read()
a = "  /* A long plan (some hundred blocks) goes on for secs seconds: single kinds of work, each in pieces of some seconds."
assert s.count(a) == 1
s = s.replace(a, b + a)
a = "excess: [6, (p, s) => this.excess(p, s)], vend: [8,"
assert s.count(a) == 1
s = s.replace(a, "excess: [6, (p, s) => this.excess(p, s)], quest: [this.T.step ? 12 : 30, (p, s) => this.quest(p, s)], vend: [8,")
a = "'outset', 'excess', 'shed', 'vend', 'forgo', 'banks', 'lazy',"
assert s.count(a) == 1
s = s.replace(a, "'outset', 'excess', 'shed', 'vend', 'forgo', 'quest', 'banks', 'lazy',")
open(f, 'w').write(s)
