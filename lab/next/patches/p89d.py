#!/usr/bin/env python3
"""p89d.py <js folder>: Denkfehler 122: with plots a step by time that ends early because its herbs are gone is stored with the time it really takes and a tenth more (trimmed). A plan that is made over in the middle of the game asks for what such a step lacks as soon as it is two hundredths short: so the tenth was fetched, at the Merchant, 5 h more for herbs the plan had never counted on. Now a hundredth more."""
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
sub("const len = (q, k) => (q.snap[k + 1][0] - q.snap[k][0]) * 1.1 + 5, L = [];","const len = (q, k) => (q.snap[k + 1][0] - q.snap[k][0]) * 1.01 + 5, L = [];")
sub("So a stored plan gets the lengths that its steps really take (a tenth more) only where","So a stored plan gets the lengths that its steps really take (a hundredth more: `whole_` in play asks for what is missing from two hundredths on) only where")
open(p,'w').write(s); print('p89d ok')
