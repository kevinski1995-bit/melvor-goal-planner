#!/usr/bin/env python3
"""relsum.py <dir of the results> <letter>: the tests before a release: new against old, case by case; everything that went wrong"""
import sys, glob, re, collections
d, L = sys.argv[1:3]; R = collections.defaultdict(dict); LONG = {}; bad = []; roam = []; n = 0
for f in glob.glob(d + '/check-*.txt'):
    t = open(f, errors='replace').read(); n += 1; 
    if not t.startswith('0 '): bad.append(f.split('/')[-1] + ' code ' + t[:40])
    cur = None
    for l in t.split('\n'):
        m = re.match(r'(new|old)(\w+) \| (g\d+) (.*?)\| first.*? ([\d.]+) h, \d+ plans?, ([\d.]+) h (\d+) steps', l)
        if m: R[(m[2], int(m[3][1:]), m[4].strip())][m[1]] = (float(m[6]), int(m[7])); continue
        m = re.match(r'LONG (\w+)', l)
        if m: cur = m[1]; continue
        m = re.match(r'(\d+) (done|better|first) ([\d.]+) (\d+)', l)
        if m and cur: LONG[cur] = (float(m[3]), int(m[4]), m[2]); continue
        if re.search(r'BAD|crash|rror|ended with|noplan', l): bad.append(f.split('-')[-1] + ' ' + l[:260])
        if l.startswith('roam') and '| games' in l: roam.append(l[:200])
print(n, 'parts'); s = collections.defaultdict(list)
for k in sorted(R):
    z = R[k]; 
    if 'new' in z and 'old' in z: s[k[0]].append(z['new'][0] / z['old'][0] - 1)
    x = 100 * (z['new'][0] / z['old'][0] - 1) if 'new' in z and 'old' in z else None
    if x is None or abs(x) > 2 or '-v' in sys.argv: print('  %-6s g%-2d %-58s old %8s new %8s %s' % (k[0], k[1], k[2][:58], z.get('old', ('-',))[0], z.get('new', ('-',))[0], '' if x is None else '%+.1f %%' % x))
for k in s: print(k, len(s[k]), 'pairs, mean %+.2f %%' % (100 * sum(s[k]) / len(s[k])))
for k in sorted(LONG):
    if k.startswith(L + '_'): o = LONG.get(k.replace(L + '_', L + 'o_')); print('  long %-12s old %s new %s %s' % (k, o, LONG[k], '' if not o else '%+.1f %%' % (100 * (LONG[k][0] / o[0] - 1))))
for l in roam: print('  ', l)
for l in bad: print('BAD', l)
