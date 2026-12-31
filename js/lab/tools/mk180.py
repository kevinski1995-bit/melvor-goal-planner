#!/usr/bin/env python3
"""pmc180.py = pmc178 + `given`: two searches at once, long plans: the one whose stored plan is clearly longer goes on at once with the plan of the other one, instead of fitting and polishing its own first"""
s=open('/tmp/m17/pmc178.py').read(); a="open(p,'w').write(s); print('ok')"; assert s.count(a)==1
n=r'''# pmc180: two searches at once, each with a stored plan of its own: the longer one was fitted and polished to the end (60 s in 'all skills 99') before the plan of the other thread was looked at. Now that one is taken right after the first plan, when it is over 1 % shorter (`given`), and the search goes on from there
def r180(a, b):
    global s
    assert s.count(a) == 1, (a[:80], s.count(a)); s = s.replace(a, b)
r180("let begun = null, half = false; if (mixs.length && !best)", "let begun = null, half = false, gift = false; if (mixs.length && !best)")
r180("let torn = m.was > 0 && !(old && best.T <= 1.06 * m.was + 300)", "const given = () => { if (!(m.mates > 1) || !begun || begun.part) return false; const was = best; join(); if (best === was || !(best.T < 0.99 * was.T)) return false; long = best.genes.length > 450; half = false; return gift = true }      // another thread has a clearly shorter plan: that one is fitted already\n    let torn = m.was > 0 && !(old && best.T <= 1.06 * m.was + 300)")
r180("rough = bare = false; await pause(); if (me !== run) return } const q = P.plan(P.clean(best)); if (P.repair(q, Infinity, 0, 50) && P.score(q) <= P.score(best)) best = q } post(said ? 'better' : 'first'); await pause(); if (me !== run) return; if (half && !begun.part) for (const g of mixs.splice(0)) {", "rough = bare = false; await pause(); if (me !== run) return } if (!given()) { const q = P.plan(P.clean(best)); if (P.repair(q, Infinity, 0, 50) && P.score(q) <= P.score(best)) best = q } } post(said ? 'better' : 'first'); await pause(); if (me !== run) return; if (half && given()) { post('better'); await pause(); if (me !== run) return } if ((half || gift) && !begun.part) for (const g of mixs.splice(0)) {")
r180("best = p; begun = g; long = best.genes.length > 450; post('better')", "best = p; begun = g; half = true; long = best.genes.length > 450; post('better')")
r180("begun.again ? [full] : twin(begun) : [full, ...twin(begun),", "begun.again ? [full] : twin(begun) : [...gift && !half ? [] : [full], ...twin(begun),")
'''
s=s.replace(a,n+a).replace('pmc178.py =','pmc180.py = pmc178 + `given` (see mk180.py). pmc178.py =',1); open('/tmp/m17/pmc180.py','x').write(s); print('ok')
