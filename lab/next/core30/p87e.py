import sys
D=sys.argv[1]
p=D+'/search.js'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
# Denkfehler 80: steps that end at experience nobody needs (Strength 44'665'026 with Strength at 99: it was a step for so many hours, whose reason nothing had found). When an earlier step ends sooner (a stock that is full earlier), such a step makes up for the
# experience all the same: 31 hours of the Water God Dungeon for nothing. They end with what is missing without them, or with the time
r("""     plays the same; but when that comes from somewhere else later on, the step gets shorter by itself, and other changes know what it is good for. least: seconds */""",
"""     plays the same; but when that comes from somewhere else later on, the step gets shorter by itself, and other changes know what it is good for. least: seconds. Experience in a skill that is at 99 anyway (crested) is no reason: such an end is looked at as if it were a time */""")
r("""p = this.seeded(p); const G = this.gXp, known = this.avowed_ ||= new WeakMap(), low = this.HP, end = Date.now() + 1000 * secs, L = [];""",
"""p = this.seeded(this.untied(p)); const G = this.gXp, known = this.avowed_ ||= new WeakMap(), low = this.HP, end = Date.now() + 1000 * secs, L = [];""")
r("""else if (w.kind === 'marks' && B.marks[i] > A.marks[i] + 1e-3) ok = set(['marks', i, B.marks[i]])
      if (!ok && own >= 0 && B.xp[own] > A.xp[own] + 1) set(['xp', own, B.xp[own]])""",
"""else if (w.kind === 'marks' && B.marks[i] > A.marks[i] + 1e-3) ok = set(['marks', i, B.marks[i]]); const idle = own >= 0 && this.crested(own, A.xp[own])
      if (!ok && idle && w.kind === 'gp' && this.funds(B) > this.funds(A) + 1) ok = set(['gp', 0, this.funds(B)]); if (!ok && own >= 0 && !idle && B.xp[own] > A.xp[own] + 1) set(['xp', own, B.xp[own]])""")
r("""  serves(p) {
""","""  /* more than x experience in skill s is of no use: it is at 99, and the goal asks for no more */
  crested(s, x) { return x >= this.X(99) - 1 && !(this.gXp[s] > x) }
  /* steps that end at such experience end after the time that they take */
  untied(p) {
    const l = p.genes.flatMap((x, k) => x.k === 'do' && x.a !== 'AGI' && x.u[0] === 'xp' && !x.pin && this.crested(x.u[1], p.snap[k][1].xp[x.u[1]]) ? [k] : []); if (!l.length) return p
    const as = (p, l) => { const q = this.clone(p); for (const k of l) q.genes[k] = { ...q.genes[k], u: ['sec', 0, p.snap[k + 1][0] - p.snap[k][0]] }; try { this.simulate(q, l[0], p.T + 6); return q.T <= p.T + 5 ? q : null } catch (e) { if (!(e instanceof Short)) throw e; return null } }
    const q = as(p, l); if (q) return q; for (const k of l) p = as(p, [k]) || p; return p
  }
  serves(p) {
""")
open(p,'w').write(s)
