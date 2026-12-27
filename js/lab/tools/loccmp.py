import sys, re, glob, collections
R = collections.defaultdict(dict)
for tag, pat in zip(sys.argv[1::2], sys.argv[2::2]):
    for f in glob.glob(pat):
        for l in open(f, errors='replace'):
            m = re.match(r'(g\d+) (.*?)\| first.*? ([\d.]+) h, \d+ plans?, ([\d.]+) h (\d+) steps', l)
            if m: R[(m[1], m[2].strip())].setdefault(tag, []).append(float(m[4]))
T = sys.argv[1::2]; s = []
for k in sorted(R, key=lambda k: (k[1][:2] == 'm_', int(k[0][1:]))):
    z = R[k]; a, b = z.get(T[0]), z.get(T[1]) if len(T) > 1 else None; x = '' if not (a and b) else '%+.1f %%' % (100 * (min(b) / min(a) - 1)); 
    if a and b: s.append(min(b) / min(a) - 1)
    print('%-4s %-58s' % (k[0], k[1][:58]), '  '.join('%s %s' % (t, '/'.join('%.1f' % v for v in z.get(t, []))) for t in T), x)
if s: print(len(s), 'pairs, mean %+.2f %%' % (100 * sum(s) / len(s)))
