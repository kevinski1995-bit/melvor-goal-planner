# p39r.py <js dir>: `renounce` in the search: sidework (skills that only earn money), abandon (the plan without one of them), as a job of strive and as one more beginning of derby
import sys
D = sys.argv[1]
def rep(f, a, b, n=1):
    p = D + '/' + f; s = open(p).read(); assert s.count(a) == n, (f, s.count(a), a[:60]); open(p, 'w').write(s.replace(a, b))
p = D + '/search.js'; s = open(p).read(); i = s.index("\n  renounce(p, secs = 6"); j = s.index("\n  }\n", i) + 5
new = """
  /* skills that goal does not ask for and that earn money in plan p: [skill, seconds, seconds of blocks for money], more than share f of the plan */
  sidework(p, f = 0.01) {
    const T = this.T, G = this.goal, of = x => { if (x.k !== 'do' || x.a === 'AGI') return -1; const a = this.act(x.a); return a.kind === 'combat' ? -1 : a.skill }, asked = new Set([...G.xp.map(z => z[0]), ...G.mxp.map(z => T.mskill[z[0]]), ...(G.fill || []).map(z => z[0])]), h = new Map()
    for (const x of p.genes) if (x.k === 'do' && x.u[0] === 'have' && G.items.some(z => z[0] === x.u[1])) asked.add(of(x)); p.genes.forEach((x, k) => { const s = of(x), t = p.snap[k + 1][0] - p.snap[k][0]; if (s < 0 || asked.has(s) || !(t > 0)) return; const e = h.get(s) || [0, 0]; e[0] += t; if (this.earns(x.u)) e[1] += t; h.set(s, e) })
    return [...h].map(([s, z]) => [s, ...z]).filter(z => z[2] > f * p.T).sort((a, b) => b[2] - a[2])
  }
  /* plan p without skill s: the money comes from somewhere else (barred), what only the lost money paid for goes, too. A polished plan or null */
  abandon(p, s, end, note = []) {
    const G = this.goal, of = x => { if (x.k !== 'do' || x.a === 'AGI') return -1; const a = this.act(x.a); return a.kind === 'combat' ? -1 : a.skill }, k = p.genes.findIndex(x => of(x) === s), q = this.clone(p), left = () => (end - Date.now()) / 1000, due = this.due, slims = this.slims, T0 = this.tariffs_, P0 = this.priced(); let ok = false; q.genes = p.genes.filter(x => of(x) !== s)
    const had = new Set(p.genes.filter(x => /^(buy|item|glove)$/.test(x.k) && !(x.k === 'item' ? G.items.some(z => z[0] === x.i) : x.k === 'buy' && (G.own || []).includes(x.g))))
    this.slims = false; this.tariffs_ = []; this.barred = s; this.due = Math.min(due || Infinity, Date.now() + 5000); this.part = (pl, z) => { const y = pl.genes[z.k]; return z.kind === 'gp' && had.delete(y) }      // what the lost money paid for goes with it, what pays anyway comes back afterwards
    try { ok = this.repair(q, 1.3 * p.T, Math.min(k, q.snap.length - 1), 150, { kept: [], far: 0.3, least: 7200 }) } finally { this.barred = undefined; this.tariffs_ = T0; this.priced(P0); this.part = null; this.slims = slims; this.due = due }
    note.push(ok ? Math.round(q.T) : 'no ' + (this.why && this.why.kind)); if (!ok) return null
    let e = this.excess(q, 0.4); note.push(Math.round(e.T)); e = this.vend(e, Math.max(0.5, Math.min(1, left()))); note.push(Math.round(e.T)); e = this.forgo(e, Math.max(0.7, Math.min(2, left())), () => {}, 2e-3).p; e = this.outfitting(this.hoist(e, 0.7), 0.7); note.push(Math.round(e.T)); return e
  }
  /* Gives up a side skill as a whole (barred in planner.js): the money comes from what is trained anyway or from fights. Training and the money made with it later justify each other, so no single change shows it: a stored plan for a new character makes Herblore potions for money, in a game with a good fighter or fisher a week of Herblore is lost. A result that is only near goes on as a line of its own */
  renounce(p, secs = 6, stat = this.renounced = { tried: 0, ok: 0, list: [] }) {
    const end = Date.now() + 1000 * secs, S = this.offer(), mem = S.barred ||= new Map()
    while (Date.now() < end - 300) {
      const l = this.sidework(p).filter(z => !(p.T > 0.97 * mem.get(z[0]))); if (!l.length) break; const s = l[0][0], note = [this.T.skills[s], Math.round(l[0][1])]; mem.set(s, p.T); stat.tried++; stat.list.push(note); const e = this.abandon(p, s, end, note); if (!e) continue
      if (this.score(e) < this.score(p) - 1e-6) { p = e; stat.ok++ } else if (this.score(e) < 1.06 * this.score(p)) S.side.push({ p: e, n: 'renounce', t: 2, s: this.score(e) })
    } return p
  }
"""
s = s[:i] + new + s[j:]; open(p, 'w').write(s)
# strive: after the first long pass of forgo
rep('search.js', "      if (this.T.step && S.swept !== best && left > 0.2) {", """      if (S.count.forgo && S.rest === false && S.bars !== best && left > 0.5 && (S.count.renounce ? S.count.renounce[1] : 0) < 4 + 0.15 * S.all) {      // side skills that only earn money
        S.bars = best; if (this.sidework(best).some(z => !(best.T > 0.97 * S.barred?.get(z[0])))) { const p = this.renounce(best, 0.5), s = this.score(p); if (s < was - 1e-6) { best = p; S.vain.clear() } else S.bars = null; note('renounce', was, this.score(best), t); if (log) console.log('   renounce', (was / 3600).toFixed(2), '->', (this.score(best) / 3600).toFixed(2)); continue }
      }
      if (this.T.step && S.swept !== best && left > 0.2) {""")
# derby: the best beginning without its side skill
rep('search.js', "    } if (!l.length) { this.lines = was; return null }\n", """    } if (!l.length) { this.lines = was; return null }
    { const b = l.reduce((a, z) => z.s < a.s ? z : a), w = each > 2 ? this.sidework(b.p, 0.03).slice(0, 2) : []; for (const [s] of w) { const t = Date.now(); this.lines = null; const S = this.offer(), p = this.abandon(b.p, s, t + 4000); (b.S.barred ||= new Map()).set(s, b.p.T); if (!p || p.T > 1.12 * b.p.T) continue; const z = { g: b.g, S, p, t: (Date.now() - t) / 1000, s: 0 }; S.barred = new Map([[s, p.T]]); l.push(z); on(z, Math.max(0.5 * each, each - z.t)) } }      // (a side skill that earns the money: the same without it)
""")
