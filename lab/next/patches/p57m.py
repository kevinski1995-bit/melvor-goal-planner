# p57m: stardust that the repair of a changed plan has to get comes from the constellation with the most experience right away (starry put it right only at the very end of a search, so that a change that needed stardust looked hours worse than it was: 300 minutes of Iridan with a sixth of the experience of Tellus)
import sys
d = sys.argv[1]
def rep(f, pairs):
    s = open(d + '/' + f, encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (f, s.count(a), a[:90])
        s = s.replace(a, b)
    open(d + '/' + f, 'w', encoding='utf8').write(s)

rep('planner.js', [
 ("  /* fills the mastery pool of skill s up to x */\n",
  """  /* the constellation for stardust, which falls at the same rate in all of them: the one with the most experience, with the skill at its highest level the one with the most mastery below 99. null: none is open */
  sky(st) {
    const T = this.T, A = this.astro_ ??= T.skills.indexOf('melvorD:Astrology'); if (A < 0) return null; const L = this.stars_ ||= T.acts.filter(a => a.skill === A && a.m >= 0 && T.tiers[a.key] && a.combos), top = this.X(99) - 1e-6, full = st.xp[A] >= top; let b = null, w = 0
    for (const a of L) { const v = full ? st.mxp[a.m] < top ? 1 + st.mxp[a.m] : 0 : a.xp; if (v > w && a.reqs.every(q => this.has(st, q))) { b = a; w = v } } return b
  }
  isdust(i) { return (this.dust_ ||= new Set(['melvorF:Stardust', 'melvorF:Golden_Stardust'].map(n => this.T.items.indexOf(n)))).has(i) }
  /* block p gathers stardust: does more of it belong there? Where its constellation is the best one, or its mastery is trained further on anyway */
  shines(pl, p) { const g = pl.genes, s = pl.snap[p + 1][1], b = this.sky(s), a = this.act(g[p].a); return !b || b.key === g[p].a || a.m >= 0 && g.some((y, n) => n > p && y.k === 'do' && y.u[0] === 'mxp' && y.u[1] === a.m && y.u[2] > s.mxp[a.m] + 1) }
  /* fills the mastery pool of skill s up to x */
"""),
 ("if (!g[p].h !== !own) { over.push(p); continue } if (this.same_ > 6 || this.leak_ || this.close && p < k - 2",
  "if (!g[p].h !== !own) { over.push(p); continue } if (!own && this.isdust(i) && !this.shines(pl, p)) break; if (this.same_ > 6 || this.leak_ || this.close && p < k - 2"),
 (" this.justly(pl, st, this.unfought(pl.from, st, i, l), amt, (a, r) => this.item(r, i), ['have', i, 1], own); const a = l.length ?",
  " this.justly(pl, st, this.unfought(pl.from, st, i, l), amt, (a, r) => this.item(r, i), ['have', i, 1], own); if (!own && this.isdust(i)) { const b = this.sky(st), e = b ? l.filter(z => z[0].key === b.key) : NONE_; if (e.length) l = e } const a = l.length ?"),
])
rep('search.js', [
 ("    const tried = (k, l) => { const q = this.clone(p); q.genes.splice(k, 1, ...l); try { this.simulate(q, k, p.T + 6); return q.T <= p.T + 5 ? q : null }",
  "    const tried = (k, l, gone = null) => { const q = this.clone(p); q.genes.splice(k, 1, ...l); if (gone) q.genes = q.genes.filter(x => x !== gone); try { this.simulate(q, k, p.T + 6); return q.T <= p.T + 5 ? q : null }"),
 ("const T = this.T, A = T.skills.indexOf('melvorD:Astrology'), top = this.X(99) - 1e-6, L = this.stars_ ||= T.acts.filter(a => a.skill === A && a.m >= 0 && T.tiers[a.key] && a.combos), no = this.starred_ ||= new WeakSet(); if (!(p.snap.length > p.genes.length) || A < 0) return p\n",
  "const T = this.T, A = T.skills.indexOf('melvorD:Astrology'), top = this.X(99) - 1e-6, no = this.starred_ ||= new WeakSet(); if (!(p.snap.length > p.genes.length) || A < 0 || !p.snap.length || !this.sky(p.snap[0][1])) return p; const L = this.stars_\n"),
 ("no.add(x); const st = p.snap[k][1], name = a.combos[x.c || 0].name, open = L.filter(b => b.reqs.every(q => this.has(st, q)))\n      const l = st.xp[A] >= top ? open.filter(b => st.mxp[b.m] < top).sort((b, c) => st.mxp[c.m] - st.mxp[b.m]) : open.sort((b, c) => c.xp - b.xp), b = l[0], as =",
  "no.add(x); const st = p.snap[k][1], name = a.combos[x.c || 0].name, b = this.sky(st), as ="),
 (" const y = as(b, x), q = y && tried(k, [y]); if (q) { no.add(y); p = q } }\n",
  """ const y = as(b, x), q = y && tried(k, [y]); if (q) { no.add(y); p = q } else if (st.xp[A] < top && /^(have|sec)$/.test(x.u[0]) && p.snap[k + 1][0] - p.snap[k][0] > long) {      // it is there for the mastery that a star asks for: then it says so, and what goes beyond that moves to the better one
        const m = a.m, from = st.mxp[m], to = p.snap[k + 1][1].mxp[m]; let v = Infinity, by = null; for (let n = k + 1; n < p.genes.length; n++) { const z = p.genes[n], w = z.k === 'do' && z.u[0] === 'mxp' && z.u[1] === m ? z.u[2] : z.k === 'buy' ? Math.max(0, ...T.boosts[z.g].reqs.filter(r => r[0] === 1 && r[1] === m).map(r => r[2] + 1e-3)) : 0; if (w > from + 1 && w < v + 1e-6) { v = Math.min(v, w); if (z.k === 'do') by = z } }
        if (v < Infinity) { const D = p.snap[k + 1][0] - p.snap[k][0], z = { ...x, u: ['mxp', m, v] }, rest = v < to - 1 && y && (x.u[0] === 'sec' ? { ...y, u: ['sec', x.u[1], D * (to - v) / (to - from), ...x.u.slice(3)] } : y), r = tried(k, rest ? [z, rest] : [z], by); if (r) { p = r; continue } }
      } }
"""),
])
