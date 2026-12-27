#!/usr/bin/env python3
"""mkrel.py <queue file> <dist> <js> <letter> [old dist, old js]: the tests before a release as one list for the machines of the cloud (js/lab/far.js)"""
import sys
q, D, J, L = sys.argv[1:5]; old = sys.argv[5:7]; W = '/tmp/m17/'; o = []
C = 'node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 '
K = 'cd /tmp/m17/ev; '; D1 = W + D + '/'
def long(cmd, n): o.append(f'{K}{cmd}; echo LONG {n}; grep -E "first|better|done|noplan|BAD|rror|grind" {n}.log | tail -n 5 | cut -c1-300; cut -c1-300 {n}.log | tail -n 2')
for d, l in [(D1, L)] + ([(W + old[0] + '/', L + 'o')] if old else []):
    for g, s, n, e in (('all_99m', 150, 'all99m', ''), ('all_99m', 120, 'over', 'POOLS=10 '), ('all_99', 120, 'all99', ''), ('dung_Impending', 120, 'event', ''), ('item_Elder_Crown', 90, 'crown', ''), ('all_80', 60, 'all80', ''), ('all_60', 60, 'all60', ''), ('item_Terran_God_Platebody', 60, 'terran', ''), ('mast_Strawberry_Cake', 60, 'straw', ''), ('own_LavaJump', 60, 'lava', '')): long(f'K=kko19.js {e}./one3.sh {d} {g} {s} {l}_{n}', f'{l}_{n}')
    long(f'./full.sh {d} all_99 60 {l}_full 46 48 28 817000', f'{l}_full')
    for z in (3, 150, 800): long(f'./mid.sh {d} all_99 60 /tmp/m17/ev/mrx_all99_{z}.json {l}_m{z}', f'{l}_m{z}')
def logic(dist, js, cases, i, secs, seed, tag): o.append(f'mkdir -p ev/LPR; CHECK=4 SAVEALL=/tmp/m17/ev/LPR/{tag} CASES=/tmp/m17/ev/{cases} ONLY={i} {C}logic.js {W}{dist}/ {W}{js}/ 0/1 400 {secs} 15 0 {seed} 2>&1 | grep -v "^LONE" | cut -c1-360 | sed "s/^/{tag} | /"')
for dist, js, t in [(D, J, 'new')] + ([(old[0], old[1], 'old')] if old else []):
    for i in range(24): logic(dist, js, 'cases.json', i, 25, 5, f'{t}typ')
    for i in range(19): logic(dist, js, 'mcases.json', i, 25, 5, f'{t}mod')
for p in range(14): o.append(f'{C}roam_h.js {D1} {W}{J}/ 0/1 4 40 20 2 {900 + p} 2>&1 | cut -c1-420 | sed "s/^/roam{p} | /"')
for s in (7, 8):
    for i in range(8):
        for dist, js, t in [(D, J, 'new')] + ([(old[0], old[1], 'old')] if old else []): logic(dist, js, 'sumcases.json', i, 40, s, f'{t}sum{s}')
open(q, 'w').write('\n'.join(o) + '\n'); print(len(o), 'lines')
