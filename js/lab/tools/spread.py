# how far a search of about 100 s is behind the best plan known for the same case (all comparison runs of the cloud): python3 spread.py <folder> <lowest dist number that counts as "now"> [least gap in %]
import sys, re, glob, collections
D, low = sys.argv[1], int(sys.argv[2]); least = float(sys.argv[3]) if len(sys.argv) > 3 else 0
best = {}; now = collections.defaultdict(list); cur = None
for f in glob.glob(D + '/check-lg33-*.txt'):
    for l in open(f, errors='replace'):
        m = re.match(r'CMP\d+ (\w+) (\d+) (\d+) (\d+)', l)
        if m: cur = m.groups(); continue
        if l.startswith('STAGES') and cur:
            z = [(float(a), float(b)) for a, b in re.findall(r'([\d.]+) s \w+ ([\d.]+)', l)]
            if z:
                k = (cur[0], int(cur[1])); e = min(b for a, b in z); best[k] = min(best.get(k, 1e9), e)
                x = [b for a, b in z if a <= 118]
                if int(cur[3]) >= low and x: now[k].append(x[-1])
            cur = None
G = []
for k, l in now.items():
    g = sum(l) / len(l) / best[k] - 1; G.append((g, k, len(l), sum(l) / len(l), min(l), max(l), best[k]))
G.sort(reverse=True)
for g, k, n, a, lo, hi, b in G:
    if 100 * g >= least: print(f'{k[0]} {k[1]}: {n} runs, mean {a:.1f} ({lo:.1f} to {hi:.1f}), best known {b:.1f}, behind {100*g:.1f} %')
print('cases', len(G), 'mean behind %.1f %%' % (100 * sum(x[0] for x in G) / len(G)), 'over 5 %%: %d' % sum(x[0] > 0.05 for x in G), 'over 10 %%: %d' % sum(x[0] > 0.1 for x in G))
