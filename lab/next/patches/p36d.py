# p36d: mingle (search.js): several actions of a gathering skill for one long step, chosen together by a small linear program
import sys
d = sys.argv[1]; s = open(f'{d}/search.js').read(); new = open('/tmp/m17/bld.js').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
a = "  /* the changes that plan(p, blocks) proposes ("; rep(a, new + a)
a = "const MOVES = {"; rep(a, "const WILD = new Set(['mining', 'gather', 'thieving'])      // kinds of actions that need no material\n" + a)
open(f'{d}/search.js', 'w').write(s); print('ok')
