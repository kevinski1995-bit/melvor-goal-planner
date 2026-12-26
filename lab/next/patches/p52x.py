# p52x: `whittle` also gives back the plan when nothing can be left out but its plain repair is clearly shorter than the best of the race so far; the race (`derby`) takes the plain repair of a list when that is shorter than the careful one (with the tools put early)
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("whittle(parts, order, secs = 5) {","whittle(parts, order, secs = 5, made = Infinity) {")
r("return o.length < order.length ? best.genes.map(x => ({ ...x })) : null","return o.length < order.length || top < 0.97 * made ? best.genes.map(x => ({ ...x })) : null")
r("The blocks of the best plan, null: nothing can be left out. this.whittled:","The blocks of the best plan, null: nothing can be left out and it is not shorter than `made` either (the best plan so far). this.whittled:")
r("this.lines = null; this.slotsBy = null; if (l.length && f.raw) { const a = this.plan(","this.lines = null; this.slotsBy = null; let raw = null; if (l.length && f.raw) { const a = this.plan(")
r("try { if (!this.repair(a, 1.35 * made, 0, 400)) continue } finally {","try { if (!this.repair(a, 1.35 * made, 0, 400)) continue; raw = a } finally {")
r("g = typeof f === 'function' ? f() : f; if (!g) continue;","g = typeof f === 'function' ? f(made) : f; if (!g) continue;")
r("} finally { this.due = this.par = 0 } if (!z.p) continue","} finally { this.due = this.par = 0 } if (raw && (!z.p || raw.T < z.p.T)) z.p = raw; if (!z.p) continue")
open(p,'w').write(s); print('ok')
