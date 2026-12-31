# test copy of a dist folder (links) in which the search throws away a large buffer every n ms, so that the browser collects garbage earlier: python3 gctest.py <dist> <new dist> <ms> <bytes>
import sys, os
a, b = map(os.path.abspath, sys.argv[1:3]); ms, by = sys.argv[3:5]
assert not os.path.exists(b); os.mkdir(b)
for f in os.listdir(a):
    if f != 'worker.js': os.symlink(os.path.realpath(os.path.join(a, f)), os.path.join(b, f))
s = open(a + '/worker.js').read(); x = '\n  simulate(pl, from = 0, limit = Infinity) {'; assert s.count(x) == 1
s = s.replace(x, x + ' { const t = Date.now(); if (t - (globalThis.gcT || 0) > %s) { globalThis.gcT = t; globalThis.gcB = new ArrayBuffer(%s); globalThis.gcB = null } }' % (ms, by))
open(b + '/worker.js', 'w').write(s)
