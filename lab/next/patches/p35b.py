# p35b: byhand (search.js): at the end of a plan masteries are trained by hand with left over material instead of only filling the pool; a job of grind
import sys
d = sys.argv[1]; s = open(f'{d}/search.js').read(); new = open('/tmp/m17/hnd.js').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
a = "  /* the changes that plan(p, blocks) proposes ("; rep(a, new + a)
rep("'outset', 'excess', 'ration', 'unspent', 'shed', 'vend',", "'outset', 'excess', ...this.mg.length ? ['byhand'] : [], 'ration', 'unspent', 'shed', 'vend',")
rep("unspent: [12, (p, s) => this.unspent(p, s)],", "unspent: [12, (p, s) => this.unspent(p, s)], ...this.mg.length ? { byhand: [12, (p, s) => this.byhand(p, s)] } : {},")
open(f'{d}/search.js', 'w').write(s); print('ok')
