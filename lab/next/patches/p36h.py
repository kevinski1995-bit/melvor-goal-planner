# p36h: training for a missing level: the longer the block, the less is left to chance (as in choose)
import sys
d = sys.argv[1]; s = open(f'{d}/planner.js').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
rep("out.push(this.do(this.pick(c)[1], ['xp', s, y])); x0 = y", "out.push(this.do(this.pickLong(c)[1], ['xp', s, y])); x0 = y")
open(f'{d}/planner.js', 'w').write(s); print('ok')
