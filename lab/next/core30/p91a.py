import sys
J=sys.argv[1]
if not J.endswith('/'): J+='/'
p=J+'search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# 150: a stored plan took things from the bank it was made with. In another bank the repair gets them at any price (11.5 h of fishing for a Message in a Bottle that one step of 0.2 h wants; 29 h of fights for a pack of Magic Bones):
# the steps that only came in by the repair are questioned first, the longest one first
r("omit(p, secs, found = p => this.publish?.(p), vain = null) {","omit(p, secs, found = p => this.publish?.(p), vain = null, known = null) {")
r("const t = p.snap[k + 1][0] - p.snap[k][0]; if (!(t > Math.max(600, 1e-3 * p.T)) || dull(x)) return; const z = t ** 0.7 * (0.15 + 0.85 * P.rng.next()); if (z > t0) { b = k; t0 = z } });","const t = p.snap[k + 1][0] - p.snap[k][0]; if (!(t > Math.max(600, 1e-3 * p.T)) || dull(x) || known && (x.u[0] === 'gp' || known(x, t))) return; const z = known ? t : t ** 0.7 * (0.15 + 0.85 * P.rng.next()); if (z > t0) { b = k; t0 = z } });")
r("(kept by the caller): what was tried for nothing, until the plan has become 3 % shorter, and the prices worked out on the way; stat.rest: not all of it was looked at yet */","(kept by the caller): what was tried for nothing, until the plan has become 3 % shorter, and the prices worked out on the way; stat.rest: not all of it was looked at yet.\n     known(step, seconds): steps that are not in question now; then the longest of the others comes first (what a repair put into a stored plan because the bank is another one) */")
open(p,'w').write(s); print('ok')
