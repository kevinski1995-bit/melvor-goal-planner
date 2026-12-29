# p62e.py <js folder> (after p62d): harness gets a second line: the training up to the level that a skill's only tablets need (Devil 90) comes before the long steps of that skill, the rest at the end; what the training found by the way for the goal gets a step of its own
import sys
J=sys.argv[1]; f=J+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""  /* Summoning is best trained by the way: every tablet that is used up in a long step gives experience as well.""","""  /* A skill whose long steps have no tablet yet when Summoning has as much experience as in from (burning logs: only Devil, from level 90 on), while the goal takes Summoning that far anyway: [the experience for that level, all its long steps, seconds of them that come too early,
     the tablet, seconds of all, the first of them], the skill with the most hours. null: none that counts */
  premature(p, from) {
    const SM = this.SUM, top = this.gXp[SM], need = this.lowtab_ ||= new Map(), by = new Map(); p.genes.forEach((x, k) => {
      const d = p.snap[k + 1][0] - p.snap[k][0]; if (x.k !== 'do' || x.a === 'AGI' || !(d > 600) || this.rehearses(x)) return; const a = this.act(x.a), s = a.skill; if (a.kind === 'combat' || a.kind === 'course' || s === SM) return
      if (!need.has(s)) { let m = [Infinity, -1]; for (const b of this.T.acts) if (b.skill === s && b.kind !== 'combat') for (const c of b.combos || []) if (c.tabs && c.tabs.length === 1 && c.tabs[0][2] < m[0]) m = [c.tabs[0][2], c.tabs[0][0]]; need.set(s, m[0] < 1e9 ? [this.X(m[0]), m[1]] : [Infinity, -1]) }
      const g = by.get(s) || [need.get(s)[0], new Set(), 0, need.get(s)[1], 0, k]; g[1].add(x); if (p.snap[k][1].xp[SM] < g[0] - 1) g[2] += d; g[4] += d; by.set(s, g) }); let b = null; for (const g of by.values()) if (g[0] <= top && g[4] > 0.04 * p.T && g[0] > from + 1 && !(b && b[4] >= g[4])) b = g; return b
  }
  /* A line for a plan that trains Summoning for long: everything else first, then the training up to the level of such a skill, then its steps, now with the tablet, and what is left of the training at the end. What the long training found by the way for the goal (the Ancient
     Ring of Skills) is found on purpose before it, by the action that takes the least when it is played (its mastery counts) */
  cleft(p, secs = 2) {
    const SM = this.SUM, S = p.snap, L = [], W = []; p.genes.forEach((x, k) => { if (this.rehearses(x) && S[k + 1][0] - S[k][0] > 600) W.push(k) }); if (!W.length) return null; const b = this.premature(p, S[W[0]][1].xp[SM]); p.genes.forEach((x, k) => { if (!W.includes(k) && !(b && b[1].has(x))) L.push(x) })
    let gain = b ? b[2] : 0; if (b) for (const k of W) if (k < b[5]) { const [t, s] = S[k], [t2, s2] = S[k + 1], over = s2.xp[SM] - Math.max(s.xp[SM], b[0]); if (over > 0) gain += (t2 - t) * over / (s2.xp[SM] - s.xp[SM]) }      // too early, or training further than that before them
    const same = (y, z) => JSON.stringify(y) === JSON.stringify(z), twin = (x, tabs) => { const a = this.act(x.a), c = a.combos && a.combos[x.c || 0]; if (!c) return x; const n = a.combos.findIndex(y => tabs(y) && same(y.pot, c.pot) && y.gl === c.gl && same(y.cons, c.cons) && (y.bf || 0) === (c.bf || 0)); return n >= 0 ? { ...x, c: n, e: undefined } : x }
    const w = p.genes[W.reduce((a, k) => S[k + 1][0] - S[k][0] > S[a + 1][0] - S[a][0] ? k : a)], as = x => ({ ...w, u: ['xp', SM, x], e: undefined, h: undefined, piece: undefined }), R = [], end = Date.now() + 1000 * secs, own = this.act(w.a).combos?.[w.c || 0]?.tabs || []
    for (const [i, n] of this.goal.items) {
      const k = W.find(k => S[k][1].items[i] < n - 1e-6 && S[k + 1][1].items[i] >= n - 1e-6); if (k === undefined) continue; this.glance(p, k); let m = null
      for (const z of (this.src(S[k][1], 'item', i) || []).filter(z => z[1] < 1e9).sort((a, b) => a[1] - b[1]).slice(0, 8)) { const x = twin(this.do(z, ['have', i, n]), y => y.tabs.length && same(y.tabs.map(t => t[0]), own.map(t => t[0]))), q = this.clone(p); q.genes = [...p.genes.slice(0, k), { ...x, e: 1 }]; try { this.simulate(q, k, Infinity) } catch (e) { if (!e.kind) throw e } const t = q.snap[k + 1] ? q.snap[k + 1][0] - q.snap[k][0] : Infinity; if (t < (m ? m[0] : Infinity)) m = [t, x] } if (m) { R.push(m[1]); gain += Math.max(0, W.reduce((t, k) => t + S[k + 1][0] - S[k][0], 0) - m[0]) }
    } if (!(gain > 0.04 * p.T)) return null
    const q = this.clone(p); q.genes = [...L, ...R, ...b ? [as(b[0])] : [], ...[...b ? b[1] : []].map(x => { const c = this.act(x.a).combos?.[x.c || 0]; return c && !c.tabs.length || x.e ? twin(x, y => y.tabs.length === 1 && y.tabs[0][0] === b[3]) : x }), as(this.gXp[SM])]; const k0 = p.genes.findIndex((x, k) => q.genes[k] !== x), bold = this.bold; this.bold = true; let ok; try { ok = this.repair(q, 1.3 * p.T, Math.max(0, k0), 900) } finally { this.bold = bold; this.look(p) } if (!ok) return null
    return this.forgo(this.excess(q, Math.max(0.3, Math.min(0.5, (end - Date.now()) / 2000))), Math.max(0.4, Math.min(0.8, (end - Date.now()) / 1000)), () => {}).p
  }
  /* Summoning is best trained by the way: every tablet that is used up in a long step gives experience as well.""")
r("""      const odds = this.odds_ ||= new Map(), kinds = (x, c) =>""","""      if (long && top > 0 && !(B && B.cut) && end - Date.now() > 1500 && !(Math.abs(p.T / (this.cut_ || 1) - 1) < 0.02)) { const o = B && !B.over ? B.q : p; this.cut_ = p.T; const y = this.cleft(o); if (y) { if (this.score(y) < this.score(p) - 1e-6) { p = y; B = this.hind_ = null } else if (this.score(y) < 1.06 * this.score(o)) B = this.hind_ = { q: y, no: new WeakMap(), from: p.T, over: false, by: this.slotsBy, cut: true } } }
      const odds = this.odds_ ||= new Map(), kinds = (x, c) =>""")
open(f,'w').write(s); print('ok')
