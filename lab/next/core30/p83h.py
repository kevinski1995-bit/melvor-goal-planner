#!/usr/bin/env python3
"""p83h.py <js folder>: (on js83g) the crops that stand on the plots when a plan begins bring their mastery experience too: at low masteries that decides how many seeds the next ones give back"""
import sys
D=sys.argv[1].rstrip('/')+'/'
def r(f,a,b,n=1):
    s=open(D+f).read(); assert s.count(a)==n,(f,a[:70],s.count(a)); open(D+f,'w').write(s.replace(a,b))
r('core.js',"return { of, base: 20 * mean / 99, start: { f, n: l.map(() => 0), s: l.map(() => -1), d: (F.ready || []).map(z => { const g = of.get(ix(z[0])); return [+z[1] || 0, ix(z[0]), +z[2] || 0, g ? g.at(lv(g.x)).b : 0] }).filter(z => z[1] >= 0 && z[2] > 0), o: null } }",
"const base = 20 * mean / 99, d = (F.ready || []).map(z => [+z[1] || 0, ix(z[0]), +z[2] || 0, 0]).filter(z => z[1] >= 0 && z[2] > 0).sort((a, b) => a[0] - b[0]); for (const z of d) { const g = of.get(z[1]); if (!g) continue; const M = lv(g.x), { s, b } = g.at(M); z[3] = b; g.x += (base + 2.4 * M) * s * z[2] / 6000 }\n    return { of, base, start: { f, n: l.map(() => 0), s: l.map(() => -1), d, o: null } }")
