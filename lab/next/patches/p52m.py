# p52m: fights blow by blow are remembered for all searches of a process (they had a memory of their own each, and it was emptied whenever it was full)
import sys
d = sys.argv[1].rstrip('/'); f = d + '/core.js'; s = open(f).read()
def r(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)
r("B = this.brawls ||= new Map(); let z = B.get(key); if (z === undefined) {", "B = this.brawls ||= this.T.reg.brawls ||= new Store(+process.env.BC || 20000); let z = B.get(key); if (z === undefined) {")
r("if (B.size > 5000) B.clear(); B.set(key, z) } return z", "B.set(key, z) } return z      // (common to all searches of this process: one takes some milliseconds)")
open(f, 'w').write(s); print('ok')
