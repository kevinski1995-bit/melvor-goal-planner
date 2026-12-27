#!/usr/bin/env python3
"""relcmp2.py <new dir> <letter> <old dir> <letter>: two cloud jobs that each ran one build: the "new" lines of both, case by case (tag without its number of the seed), and the long goals"""
import sys, glob, re, collections
def read(d):
    R = {}; LONG = {}; bad = []; roam = []; n = 0
    for f in glob.glob(d + '/check-*.txt'):
        t = open(f, errors='replace').read(); n += 1; cur = None
        if not t.startswith('0 '): bad.append(f.split('/')[-1] + ' code ' + t[:40].replace('\n', ' '))
        for l in t.split('\n'):
            m = re.match(r'new(\w+) \| (g\d+) (.*?)\| first.*? ([\d.]+) h, \d+ plans?, ([\d.]+) h (\d+) steps', l)
            if m: R[(m[1], int(m[2][1:]), m[3].strip())] = (float(m[5]), int(m[6])); continue
            m = re.match(r'LONG (\w+)', l)
            if m: cur = m[1]; continue
            m = re.match(r'(\d+) (done|better|first) ([\d.]+) (\d+)', l)
            if m and cur: LONG[cur] = (float(m[3]), int(m[4]), m[2]); continue
            if re.search(r'BAD|crash|rror|ended with|noplan', l): bad.append(f.split('-')[-1] + ' ' + l[:260])
            if l.startswith('roam') and '| games' in l: roam.append(l[:200])
    return R, LONG, bad, roam, n
A, LA, bad, roam, n = read(sys.argv[1]); B, LB, _, _, m = read(sys.argv[3]); print(n, 'and', m, 'parts'); s = collections.defaultdict(list)
for k in sorted(A):
    if k not in B: print('  only new', k, A[k]); continue
    x = 100 * (A[k][0] / B[k][0] - 1); s[k[0]].append(x)
    if abs(x) > 2 or '-v' in sys.argv: print('  %-6s g%-2d %-62s before %8.1f now %8.1f %+.1f %%' % (k[0], k[1], k[2][:62], B[k][0], A[k][0], x))
for k in s: print(k, len(s[k]), 'pairs, mean %+.2f %%' % (sum(s[k]) / len(s[k])))
for k in sorted(LA):
    o = LB.get(sys.argv[4] + k[len(sys.argv[2]):]); print('  long %-12s before %s now %s %s' % (k, o, LA[k], '' if not o else '%+.1f %%' % (100 * (LA[k][0] / o[0] - 1))))
for l in roam: print('  ', l)
for l in bad: print('BAD', l)
