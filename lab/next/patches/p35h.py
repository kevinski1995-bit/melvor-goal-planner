# p35h: derby (several beginnings of combined goals are searched for a while, the best one goes on) and foremost (the part that makes what the others use up goes first), search.js
import sys
d = sys.argv[1]; s = open(f'{d}/search.js').read(); new = open('/tmp/m17/drb3.js').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
a = "  /* Several goals at once: the stored plans of the parts, one after the other."; rep(a, new + a)
rep("const t0 = Date.now(), end = t0 + secs * 1000, own = parts.map(l => new Set(l)), seen = new Map(),", "this.arranged = null; const t0 = Date.now(), end = t0 + secs * 1000, own = parts.map(l => new Set(l)), seen = new Map(),")
rep("this.arranged = { plays: seen.size,", "this.arranged = { makers: this.foremost(one), plays: seen.size,")
open(f'{d}/search.js', 'w').write(s); print('ok')
