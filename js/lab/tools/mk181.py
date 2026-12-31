#!/usr/bin/env python3
"""pmc181.py = pmc180 + `handed`: a plan that another thread made for the very same state is played as it is, instead of being fitted anew (loan, prices, once more): 9 s of the search each time in 'all skills 99'"""
s=open('/tmp/m17/pmc180.py').read(); a="open(p,'w').write(s); print('ok')"; assert s.count(a)==1
n=r'''# pmc181: a plan of another thread fits as it is, it was made for the same state (`handed`). Only when it does not play it is fitted like any other
r180("    const join = () => {", "    const handed = z => { const g = from(z.genes); P.sure ||= new WeakSet(); for (const x of g) if (x.k === 'slots') P.sure.add(x); const q = P.plan(g); return P.repair(q, 1.0005 * z.seconds + 60, 0, 20) ? q : null }\n    const join = () => {")
r180("const p = fit(z.genes, z.seconds); if (p && (!best ||", "const p = handed(z) || fit(z.genes, z.seconds); if (p && (!best ||")
'''
s=s.replace(a,n+a).replace('pmc180.py =','pmc181.py = pmc180 + `handed` (see mk181.py). pmc180.py =',1); open('/tmp/m17/pmc181.py','x').write(s); print('ok')
