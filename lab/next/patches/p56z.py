#!/usr/bin/env python3
"""p56z: js55y -> js55z. two familiars in a fight that have no synergy (they were never offered)"""
import sys, shutil, os
S, D = '/tmp/m17/js55y', '/tmp/m17/js55z'
if os.path.exists(D): shutil.rmtree(D)
shutil.copytree(S, D)
def r(f, a, b, n=1):
    p = D + '/' + f; t = open(p).read(); c = t.count(a)
    if c != n: sys.exit('%s: %d times %r' % (f, c, a[:90]))
    open(p, 'w').write(t.replace(a, b))
r('search.js', "    let v0 = 0, had; const now = this.fight(s, a, lv, eq, ek, OPEN, x.c || 0);", "    let v0 = 0, had; const one = [], syn = new Set(T.csyn.map(y => y.a + '|' + y.b)), now = this.fight(s, a, lv, eq, ek, OPEN, x.c || 0);")
p = D + '/search.js'; t = open(p).read(); i = t.index("  extras_(p, j, all = false) {"); j = t.index("  /* block k with what comes out best by the estimate", i); b = t[i:j]
for a, c, n in (("    for (const z of c) {\n", "    const go = z => {\n", 1), ("typeof r === 'string') continue;", "typeof r === 'string') return;", 1), ("if (!(y > 0)) continue\n", "if (!(y > 0)) return\n", 1),
    ("[3, T.cfam[f].mark, 1]])]); if (t < 1e16) l.push([t, z])\n    }\n    return l\n", """[3, T.cfam[f].mark, 1]])]); if (t < 1e16) { l.push([t, z]); if (z.fam && z.fam.length === 1) one.push([t, z.fam[0]]) }
    }; c.forEach(go); if (one.length > 1) { const L = one.sort((a, b) => a[0] - b[0]).slice(0, 6).map(z => z[1]).sort((a, b) => a - b); L.forEach((a, n) => { for (const b of L.slice(n + 1)) if (!syn.has(a + '|' + b)) go({ fam: [a, b] }) }) }      // two that have no synergy work side by side as well, and bring twice the experience: the best ones of those alone
    return l
""", 1)):
    if b.count(a) != n: sys.exit('extras_: %d times %r' % (b.count(a), a[:80]))
    b = b.replace(a, c)
t = t[:i] + b + t[j:]; open(p, 'w').write(t)
r('search.js', "...T.csyn.map(y => [y.a, y.b])]) { if (fam.some(n => !(room(lying(T.cfam[n].i), j) > 50))) continue;", "...T.cfam.flatMap((_, a) => T.cfam.slice(a + 1).map((_, n) => [a, a + 1 + n]))]) { if (fam.some(n => !(room(lying(T.cfam[n].i), j) > 50))) continue;")
print('js55z ok')
