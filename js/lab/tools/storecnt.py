# test copy of a dist folder (tables and seeds as links) with other sizes of the stores and counters: python3 storecnt.py <dist> <new dist> <CX> <FC> [FE for sets and lists, 1]; run with -r ./storecnt.js
import sys, os
a, b = map(os.path.abspath, sys.argv[1:3]); cx, fc = sys.argv[3:5]
assert not os.path.exists(b); os.mkdir(b)
for f in os.listdir(a):
    if f != 'worker.js': os.symlink(os.path.join(a, f), os.path.join(b, f))
s = open(a + '/worker.js').read()
def r(x, y, n=1):
    global s
    assert s.count(x) == n, (x, s.count(x)); s = s.replace(x, y)
r("this.ctxs = new Store(+process.env.CX || 9000)", "this.ctxs = new Store(%s)" % cx)
r("FC: '12000'", "FC: '%s'" % fc)
r("constructor(max) { this.max = max; this.a = new Map(); this.b = new Map() }", "constructor(max) { this.max = max; this.a = new Map(); this.b = new Map(); this.h = this.g = this.m = this.t = 0; (globalThis.STORES ||= []).push(this) }")
r("get(k) { let r = this.a.get(k); if (r === undefined && (r = this.b.get(k)) !== undefined) this.set(k, r); return r }", "get(k) { let r = this.a.get(k); if (r !== undefined) this.h++; else if ((r = this.b.get(k)) !== undefined) { this.g++; this.set(k, r) } else this.m++; return r }")
open(b + '/worker.js', 'w').write(s)
