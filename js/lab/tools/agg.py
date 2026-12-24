# agg.py <plan a .json> <hours to skip in a> <plan b .json> [least minutes]: time per action in both, where they differ
import json, sys
from collections import defaultdict
a, skip, b = json.load(open(sys.argv[1])), float(sys.argv[2]) * 3600, json.load(open(sys.argv[3])); least = float(sys.argv[4]) if len(sys.argv) > 4 else 15
def tot(d, s):
    m = defaultdict(float)
    for x in d['blocks']:
        t0, t1 = x['t'], x['t'] + x.get('dt', 0)
        if t1 <= s: continue
        m[(x.get('k') or '') + ' ' + str(x.get('act') or x.get('dungeon') or x.get('item') or x.get('own') or x.get('slots') or '')[:50] + ' ' + str((x.get('cond') or {}).get('t', ''))] += t1 - max(t0, s)
    return m
A, B = tot(a, skip), tot(b, 0)
print('rest of a %.2f h, b %.2f h' % ((a['seconds'] - skip) / 3600, b['seconds'] / 3600))
l = sorted(((B[k] - A[k]) / 60, k) for k in set(A) | set(B)); p = sum(x for x, k in l if abs(x) < least)
for x, k in l:
    if abs(x) >= least: print('%+7.0f min  %-70s %7.1f -> %7.1f h' % (x, k, A[k] / 3600, B[k] / 3600))
print('others %+.0f min' % p)
