# p35d: arrange (search.js): in which order the stored plans of several goals are put one after the other
import sys
d = sys.argv[1]; s = open(f'{d}/search.js').read(); new = open('/tmp/m17/arr.js').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
a = "  /* a plan made for something else is made to fit, for secs seconds at a time:"; rep(a, new + a)
open(f'{d}/search.js', 'w').write(s); print('ok')
