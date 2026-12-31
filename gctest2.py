# like gctest.py, but the buffer is kept until the next one comes (<held> of them)
import sys, os
a, b = map(os.path.abspath, sys.argv[1:3]); ms, by, held = sys.argv[3:6]
assert not os.path.exists(b); os.mkdir(b)
for f in os.listdir(a):
    if f != 'worker.js': os.symlink(os.path.realpath(os.path.join(a, f)), os.path.join(b, f))
s = open(a + '/worker.js').read(); x = '\n  simulate(pl, from = 0, limit = Infinity) {'; assert s.count(x) == 1
s = s.replace(x, x + ' { const t = Date.now(); if (t - (globalThis.gcT || 0) > %s) { globalThis.gcT = t; const l = globalThis.gcB ||= []; l.push(new ArrayBuffer(%s)); if (l.length > %s) l.shift() } }' % (ms, by, held))
open(b + '/worker.js', 'w').write(s)
