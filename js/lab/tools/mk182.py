#!/usr/bin/env python3
"""pmc182.py = pmc180 + `whilst` for a running plan that has become longer, before it is shown"""
s=open('/tmp/m17/pmc180.py').read(); a="open(p,'w').write(s); print('ok')"; assert s.count(a)==1
n=r'''# pmc182: a running plan that has become longer often waits for the plots with something behind it that could be done meanwhile (Denkfehler 42, p84g): put right before it is shown (0.1 to 0.5 s)
r180("let said = false; if (old && m.was > 0 && best.T > 1.002 * m.was + 30) { if (best.T <= 1.3 * m.was + 60)", "let said = false; if (old && m.was > 0 && best.T > 1.002 * m.was + 30) { best = P.whilst(best, 1.5); if (best.T <= 1.3 * m.was + 60)")
'''
s=s.replace(a,n+a).replace('pmc180.py =','pmc182.py = pmc180 + `whilst` for a running plan (see mk182.py). pmc180.py =',1); open('/tmp/m17/pmc182.py','x').write(s); print('ok')
