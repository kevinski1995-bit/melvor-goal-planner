# p35c: restyle (search.js): the order in which a plan trains Attack, Strength and Defence
import sys
d = sys.argv[1]; s = open(f'{d}/search.js').read(); new = open('/tmp/m17/rst.js').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
a = "  /* the changes that plan(p, blocks) proposes ("; rep(a, new + a)
open(f'{d}/search.js', 'w').write(s); print('ok')
