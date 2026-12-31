# test copy of a dist folder (tables and seeds as links) that writes heap snapshots at certain seconds of the search: python3 snapat.py <dist> <new dist>; run with -r ./snapat.js SNAPS=20,60 SNAPTO=<prefix>
import sys, os
a, b = map(os.path.abspath, sys.argv[1:3])
assert not os.path.exists(b); os.mkdir(b)
for f in os.listdir(a):
    if f != 'worker.js': os.symlink(os.path.join(a, f), os.path.join(b, f))
s = open(a + '/worker.js').read()
import re
m = [x for x in re.finditer(r'\n  simulate\(pl, from = 0, limit = Infinity\) \{', s)]
print(len(m), [s[x.start():x.end()] for x in m])
assert m
x = m[0]; s = s[:x.end()] + ' if (globalThis.SNAPIT) globalThis.SNAPIT();' + s[x.end():]
open(b + '/worker.js', 'w').write(s)
