# like gctest2.py (0 bytes: no buffer), and says every 10 s how many plans were played so far (SIM lines): python3 gctest3.py <dist> <new dist> <ms> <bytes> <held>
import sys, os
a, b = map(os.path.abspath, sys.argv[1:3]); ms, by, held = sys.argv[3:6]
assert not os.path.exists(b); os.mkdir(b)
for f in os.listdir(a):
    if f != 'worker.js': os.symlink(os.path.realpath(os.path.join(a, f)), os.path.join(b, f))
s = open(a + '/worker.js').read(); x = '\n  simulate(pl, from = 0, limit = Infinity) {'; assert s.count(x) == 1
s = s.replace(x, x + ' { const t = Date.now(); globalThis.simN = (globalThis.simN || 0) + 1; if (t > (globalThis.simT || 0)) { if (!globalThis.sim0) globalThis.sim0 = t; globalThis.simT = t + 10000; console.log("SIM", ((t - globalThis.sim0) / 1000).toFixed(0), globalThis.simN) } if (%s && t - (globalThis.gcT || 0) > %s) { globalThis.gcT = t; const l = globalThis.gcB ||= []; l.push(new ArrayBuffer(%s)); if (l.length > %s) l.shift() } }' % (by, ms, by, held))
open(b + '/worker.js', 'w').write(s)
