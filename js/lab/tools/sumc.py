# sumc.py <seeds> <goal,..> <dist,..>: hours over time of the logs ev/C_<dist>_<goal>_<seed>.log side by side: the best plan known after 15, 30, 60, 100 s and at the end
import sys, re, os
seeds, goals, dists = sys.argv[1].split(','), sys.argv[2].split(','), sys.argv[3].split(',')
at = [10, 15, 30, 60, 100, 1e9]
print(f'{"goal":16s} {"dist":10s} sd ' + ' '.join(f'{("%d s" % a if a < 1e8 else "end"):>8s}' for a in at))
for g in goals:
    for d in dists:
        rows = []
        for s in seeds:
            f = f'/tmp/m17/ev/C_{d}_{g}_{s}.log'
            if not os.path.exists(f): continue
            pts = []
            for z in open(f, errors='replace').read().replace('\0', '').splitlines():
                m = re.match(r'\s*(\d+) (first|better|done|\w+) ([\d.]+)', z)
                if m: pts.append((int(m[1]), float(m[3])))
                m = re.match(r'end (\d+) ([\d.]+)', z)
                if m: pts.append((int(m[1]), float(m[2])))
            if not pts: continue
            row = [min([h for t, h in pts if t <= a], default=float('nan')) for a in at]; rows.append(row)
            print(f'{g:16s} {d:10s} {s:>2s} ' + ' '.join(f'{h:8.1f}' for h in row))
        if len(rows) > 1: print(f'{"":16s} {"mean":10s}    ' + ' '.join(f'{sum(r[i] for r in rows)/len(rows):8.1f}' for i in range(len(at))))
