#!/usr/bin/env python3
"""den.py <dir> <command number> [kind]: what the second skill costs: T(A,B) against T(A)+T(B), from the results of the cloud (best of the seeds)"""
import sys, glob, re, json
d, c = sys.argv[1:3]; kind = sys.argv[3] if len(sys.argv) > 3 else None; N = json.load(open('/tmp/m17/dennames.json')); R = {}
for f in glob.glob(f'{d}/check-*-{c}-*.txt'):
    for l in open(f, errors='replace'):
        m = re.match(r'g(\d+) .*?\| first.*? ([\d.]+) h, \d+ plans?, ([\d.]+) h (\d+) steps', l)
        if m: R.setdefault(int(m[1]), []).append(float(m[3]))
print(len(R), 'cases'); T = {tuple(N[i]): min(v) for i, v in R.items()}; sp = [max(v) / min(v) - 1 for v in R.values() if len(v) > 1]
if sp: print('spread of two seeds: mean %.1f %%, over 5 %%: %d of %d' % (100 * sum(sp) / len(sp), sum(s > 0.05 for s in sp), len(sp)))
o = []
for (k, a, b), t in T.items():
    if not b or kind and k != kind: continue
    x, y = T.get((k, a, '')), T.get((k, b, ''))
    if x is None or y is None: continue
    o.append(((x + y - t) / min(x, y), k, a, b, x, y, t))
o.sort(); print(len(o), 'pairs with both singles')
for z in o[:25]: print('%6.1f %% saved | %s %s %.1f + %s %.1f -> %.1f' % (100 * z[0], z[1], z[2], z[4], z[3], z[5], z[6]))
if len(o) > 25: print('..'); [print('%6.1f %% saved | %s %s %.1f + %s %.1f -> %.1f' % (100 * z[0], z[1], z[2], z[4], z[3], z[5], z[6])) for z in o[-12:]]
