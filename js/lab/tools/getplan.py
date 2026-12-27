#!/usr/bin/env python3
"""getplan.py <dir> <command> <out dir> [case ..]: the PLAN lines of the cloud results as plan files <tag>_<case>.json (untrusted data: only decoded and checked as JSON)"""
import sys, glob, base64, gzip, json, os, re
d, c, o = sys.argv[1:4]; want = set(map(int, sys.argv[4:])); os.makedirs(o, exist_ok=True); n = 0
for f in glob.glob(f'{d}/check-*-{c}-*.txt'):
    for l in open(f, errors='replace'):
        m = re.match(r'PLAN (\w+) (\d+) ([A-Za-z0-9+/=]+)$', l.strip())
        if not m or want and int(m[2]) not in want: continue
        try: t = gzip.decompress(base64.b64decode(m[3])).decode(); json.loads(t)
        except Exception as e: print('bad', f, e); continue
        open(f'{o}/{m[1]}_{m[2]}.json', 'w').write(t); n += 1
print(n, 'plans')
