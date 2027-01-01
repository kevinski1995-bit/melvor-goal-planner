import sys
J=sys.argv[1]
if not J.endswith('/'): J+='/'
p=J+'search.js'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
# 156: the first ten places cost the time that the money for them takes, and no more. Where a plan gets much longer than that (1'238 to 1'385 hours once), the repair behind it went astray: again with the money of the plan as it was, then in the thorough way
r("if (!ok) { stat.why = r.why; this.slotsBy = was; return no(r.why || 'none') } q = r.genes.length > 700 ? r :", "if (!ok) { stat.why = r.why; this.slotsBy = was; return no(r.why || 'none') } const top = q.T + 1.3 * t + 0.01 * q.T, over = this.fresh_; if (r.T > top) { stat.astray = [r.T]; for (const [g, f] of [[q.genes.filter(x => !(x.k === 'slots' && x.n <= m)), over], [l, true], [q.genes.filter(x => !(x.k === 'slots' && x.n <= m)), true]]) { if (!(r.T > top)) break; this.fresh_ = f; try { const y = this.plan([...lead(), ...g]); if (this.repair(y, r.T, 0, 300) && y.T < r.T) r = y; stat.astray.push(y.T) } finally { this.fresh_ = over } } } q = r.genes.length > 700 ? r :")
open(p,'w').write(s); print('ok')
