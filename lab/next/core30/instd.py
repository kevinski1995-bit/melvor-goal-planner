# test copy of a dist folder (links) with text replaced in worker.js: python3 instd.py <dist> <new dist> <file with lines "old ==> new">
import sys, os
a, b = map(os.path.abspath, sys.argv[1:3])
assert not os.path.exists(b); os.mkdir(b)
for f in os.listdir(a):
    if f != 'worker.js': os.symlink(os.path.realpath(os.path.join(a, f)), os.path.join(b, f))
s = open(a + '/worker.js').read()
for l in open(sys.argv[3]).read().split('\n@@\n'):
    if not l.strip(): continue
    x, y = l.strip('\n').split(' ==> '); assert s.count(x) == 1, (s.count(x), x[:100]); s = s.replace(x, y)
open(b + '/worker.js', 'w').write(s)
