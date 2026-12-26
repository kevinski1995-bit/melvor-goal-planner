# roamsum.py <folder of status files> <cmd number> [kind to list]: the results of roam.js from all machines
import sys, re, glob, collections
D, c = sys.argv[1], sys.argv[2]; show = sys.argv[3] if len(sys.argv) > 3 else None
G = H = B = L = 0; kinds = collections.Counter(); lines = collections.defaultdict(list); first = []; anew = []; ch = 0.; n = 0; small = 0; twice = 0; mend = 0; crash = 0; files = 0; fails = 0; pct = []
for f in sorted(glob.glob(f'{D}/check-*-{c}-*.txt')):
    t = open(f, errors='replace').read(); files += 1; part = f.split('-')[-1][:-4]
    if re.search(r' done \d+ goals ', t): files -= 1; continue  # an older command with this number
    if not re.search(r'^games ', t, re.M): crash += 1; lines['no end of the part'].append(part + ' ' + t[-300:].replace('\n', ' '))
    for l in t.split('\n'):
        m = re.match(r'games (\d+) plans anew (\d+) bad (\d+) longer (\d+) mean change (-?[\d.]+) %, small steps (\d+), played after a repair (\d+), twice (\d+)', l)
        if m: g, h, b, lo = map(int, m.groups()[:4]); G += g; H += h; B += b; L += lo; ch += float(m[5]) * h; small += int(m[6]); mend += int(m[7]); twice += int(m[8])
        elif l.startswith('BAD'):
            w = l.split(' | ')[-1] if 'crash' not in l[:12] else l; k = re.sub(r'\{.*', '', w); k = re.sub(r'[\d.]+', '#', k)[:46]
            if 'longer' in w: k = 'longer' + (' chance' if 'chance' in w else '') + (' other' if 'other things' in w else '')
            if 'does not play' in w: k = 'does not play ' + (re.search(r'"kind":"(\w+)"', w) or [0, 'other length'])[1]
            if 'fail' in w: k = 'fail ' + (re.search(r'"kind":"(\w+)"', w) or [0, '?'])[1]
            kinds[k] += 1; lines[k].append(part + ' ' + l[4:])
        else:
            m = re.search(r'\| first(?: slots [\d>]+)? ([\d.]+) s ([\d.]+) h, \d+ plans, ([\d.]+) h (\d+) steps', l)
            if m: first.append(float(m[1])); pct.append(float(m[3]) / max(.01, float(m[2])))
            anew += [float(x) for x in re.findall(r'-> [\d.]+ \(([\d.]+) s\)', l)]
hop = {'': [], '*': [], '!': []}
for f in sorted(glob.glob(f'{D}/check-*-{c}-*.txt')):
    for l in open(f, errors='replace'):
        if l.startswith('g') and ' | first ' in l:
            for m in re.finditer(r'\| (?:in )?(\d+)(\*?)(!?)(?: slots \d+>\d+)?: ([\d.]+) -> ([\d.]+) \(', l):
                x, y = float(m[4]), float(m[5])
                if x > 3: hop['!' if m[3] else '*' if m[2] else ''].append((y / x - 1, x))
for k, n in (('', 'as expected'), ('*', 'with chance'), ('!', 'other things done')):
    v = [z[0] for z in hop[k]]
    if v: print(f'planned anew, {n}: {len(v)}, mean {100 * sum(v) / len(v):+.2f} %, longer than 0.3 %: {100 * sum(z > .003 for z in v) / len(v):.1f} %, than 1 %: {100 * sum(z > .01 for z in v) / len(v):.1f} %, than 3 %: {100 * sum(z > .03 for z in v) / len(v):.1f} %, mean of those that got longer {100 * sum(z for z in v if z > 0) / len(v):.2f} %')
first.sort(); anew.sort(); q = lambda l, p: l[min(len(l) - 1, int(p * len(l)))] if l else 0
print(f'{files} parts, {G} games, {H} plans anew, bad {B} (longer {L}), mean change of the plan when planned anew {ch / max(1, H):.2f} %, played only after a repair {mend}')
print('first plan after s: median %.1f, 90 %% %.1f, 99 %% %.1f, most %.1f | anew: median %.1f, 90 %% %.1f, 99 %% %.1f, most %.1f' % (q(first, .5), q(first, .9), q(first, .99), q(first, 1), q(anew, .5), q(anew, .9), q(anew, .99), q(anew, 1)))
for k, v in kinds.most_common(): print(f'{v:5d} {k}')
if crash: print(crash, 'parts without an end')
if show:
    for k in lines:
        if show in k: 
            for x in lines[k][:int(sys.argv[4]) if len(sys.argv) > 4 else 12]: print('  ', x[:330])
