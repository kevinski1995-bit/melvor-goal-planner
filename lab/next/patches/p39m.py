# p39m: `renounce`: gives up a side skill as a whole. Stored plans earn their money with Herblore potions; in a running game a fight or the skill that is trained anyway often pays better, but leaving out one block of it
#       alone never shows that: its training is paid back by the later money steps, and those are only fast because of the training
import sys
D = sys.argv[1]
def patch(f, reps):
    s = open(D + '/' + f).read()
    for a, b in reps:
        assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    open(D + '/' + f, 'w').write(s)
patch('planner.js', [("const o = t === 'gp' ? S.gp.concat(l, this.earners(st)) :", "const o = t === 'gp' ? this.barred === undefined ? S.gp.concat(l, this.earners(st)) : S.gp.concat(l, this.earners(st)).filter(z => z[0].kind === 'combat' || z[0].skill !== this.barred) :")])
new = """
  /* gives up a side skill as a whole: all its blocks go, money comes from anything else (barred), and what the lost money paid for has to be worth it again (forgo). The skill that earns the most hours first, again only when
     the plan is 3 % shorter than at the last try. What comes close goes on as a line of its own */
  renounce(p, secs = 6, stat = this.renounced = { tried: 0, ok: 0, list: [] }) {
    const end = Date.now() + 1000 * secs, T = this.T, S = this.offer(), G = this.goal, mem = S.barred ||= new Map(), slims = this.slims, sideof = x => { if (x.k !== 'do' || x.a === 'AGI') return -1; const a = this.act(x.a); return a.kind === 'combat' ? -1 : a.skill }
    const asked = new Set([...G.xp.map(z => z[0]), ...G.mxp.map(z => T.mskill[z[0]])]); for (const x of p.genes) if (x.k === 'do' && x.u[0] === 'have' && G.items.some(z => z[0] === x.u[1])) asked.add(sideof(x))
    while (Date.now() < end - 300) {
      const h = new Map(); p.genes.forEach((x, k) => { const s = sideof(x), t = p.snap[k + 1][0] - p.snap[k][0]; if (s < 0 || asked.has(s) || !(t > 0)) return; const e = h.get(s) || [0, 0]; e[0] += t; if (this.earns(x.u)) e[1] += t; h.set(s, e) })
      const l = [...h].filter(([s, [t, w]]) => w > 0.01 * p.T && !(p.T > 0.97 * mem.get(s))).sort((a, b) => b[1][1] - a[1][1]); if (!l.length) break
      const s = l[0][0], k = p.genes.findIndex(x => sideof(x) === s), q = this.clone(p), left = () => (end - Date.now()) / 1000; q.genes = p.genes.filter(x => sideof(x) !== s); mem.set(s, p.T); stat.tried++; let ok = false; const due = this.due
      this.slims = false; this.barred = s; this.due = Math.min(due || Infinity, Date.now() + 5000)
      const had = new Set(p.genes.filter(x => /^(buy|item|glove)$/.test(x.k) && !(x.k === 'item' ? G.items.some(z => z[0] === x.i) : x.k === 'buy' && (G.own || []).includes(x.g)))); this.part = (pl, z) => { const y = pl.genes[z.k]; return z.kind === 'gp' && had.delete(y) }      // what the lost money paid for goes with it, what pays anyway comes back afterwards
      try { ok = this.repair(q, 1.25 * p.T, Math.min(k, q.snap.length - 1), 150, { kept: [], far: 0.3, least: 7200 }) } finally { this.barred = undefined; this.part = null; this.slims = slims; this.due = due }
      const note = [T.skills[s], Math.round(l[0][1][0]), ok ? Math.round(q.T) : 'no ' + (this.why && this.why.kind)]; stat.list.push(note); if (!ok) continue
      let e = this.excess(q, 0.4); note.push(Math.round(e.T)); e = this.forgo(e, Math.max(1, Math.min(2, left())), () => {}, 2e-3).p; note.push(Math.round(e.T)); e = this.outfitting(this.hoist(e, 1), 1); note.push(Math.round(e.T)); e = this.vend(e, Math.max(0.5, Math.min(1, left())))
      note.push(Math.round(e.T))
      if (this.score(e) < this.score(p) - 1e-6) { p = e; stat.ok++ } else if (this.score(e) < 1.06 * this.score(p)) S.side.push({ p: e, n: 'renounce', t: 2, s: this.score(e) })
    } return p
  }"""
s = open(D + '/search.js').read(); a = "\n  fray(p, secs) {"; i = s.index(a); assert s.count(a) == 1; j = s.rfind("\n  }\n", 0, i) + 5; print(repr(s[j - 5:j + 60]))
s = s[:j - 1] + new + s[j - 1:]; open(D + '/search.js', 'w').write(s)
