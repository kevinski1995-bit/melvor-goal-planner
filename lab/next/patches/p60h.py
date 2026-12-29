#!/usr/bin/env python3
"""p60h.py <js dir>: one action for all steps that train the same skill (sole): an action has a mastery level of its own, so a plan that changes a single step to the better action looks longer although all steps together are shorter (Thieving 99 from kko's game: Fisherman up to 92, then Lumberjack 151.8 h; Lumberjack from 65 on 144.4 h). And what a plan spends most time on (mainly): not only its longest block, any action that does it"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
rep("""  /* A fight eats what lies there, the kind there is most of,""","""  /* Several actions that train the same skill, or earn money with it. Each has a mastery level of its own and starts slowly with it, so a plan where a single step gets the better action looks longer, although all of them together are shorter (Thieving 99: Fisherman up to 92 and Lumberjack after it
     takes 152 h, Lumberjack from 65 on 144 h). So here all steps from some place on get one action at once: one that the plan has, or one of the two quickest others. vain: what was tried on a plan of about this length */
  sole(p, secs = 1.5, vain = new Set()) {
    const end = Date.now() + 1000 * secs, T = this.T, leash = this.leash; this.leash = 0; try { for (let more = true; more && Date.now() < end;) {
      more = false; const G = new Map(), tag = Math.round(200 * Math.log(p.T)), L = []
      p.genes.forEach((x, k) => { if (x.k !== 'do' || x.a === 'AGI') return; const a = this.act(x.a), u = x.u, s = a.skill; if (a.kind === 'combat' || a.kind === 'course' || !(a.m >= 0) || !(u[0] === 'gp' || u[0] === 'sec' || (u[0] === 'xp' || u[0] === 'fill') && u[1] === s)) return; const t = p.snap[k + 1][0] - p.snap[k][0]; let g = G.get(s); if (!g) G.set(s, g = { t: 0, ks: [], by: new Map() }); g.t += t; g.ks.push(k); const b = g.by.get(x.a) || [0, 0, 0]; b[0] += t; if (t > b[1]) { b[1] = t; b[2] = x.c || 0 } g.by.set(x.a, b) })
      for (const [s, g] of G) {
        if (!(g.t > 0.04 * p.T)) continue; const W = [...g.by].filter(([, b]) => b[0] > 0.01 * p.T).map(([a, b]) => [a, b[2]]); let k0 = g.ks[0], m = 0; for (const k of g.ks) { const t = p.snap[k + 1][0] - p.snap[k][0]; if (t > m) { m = t; k0 = k } }
        const st = p.snap[k0][1], l = []; this.glance(p, k0); for (const [t, z] of this.src(st, 'xp', s).map(z => [z[1] * 1e5 + this.ulock(st, z[2]), z]).filter(z => z[0] < 1e15 && z[1][0].kind !== 'combat' && z[1][0].skill === s).sort((a, b) => a[0] - b[0])) { if (l.length > 1) break; const a = z[0].key; if (!l.some(y => y[0] === a) && !W.some(y => y[0] === a)) l.push([a, z[3] || 0]) }
        for (const [a, c] of [...W, ...l]) { const A = this.act(a), ks = g.ks.filter(k => p.genes[k].a !== a && A.reqs.every(r => r[0] !== 0 || this.has(p.snap[k][1], r))); if (!ks.length) continue; const t = ks.reduce((t, k) => t + p.snap[k + 1][0] - p.snap[k][0], 0); if (t > 0.02 * p.T) L.push([t, a, c, ks]) }
      }
      for (const [, a, c, ks] of L.sort((x, y) => y[0] - x[0])) { let half = ks; for (let n = 0; n < 3 && half.length; n++) {
        if (Date.now() > end) return p; const h = a + c + '|' + tag + '|' + half.length; if (!vain.has(h)) {
          vain.add(h); const q = this.clone(p); q.genes = p.genes.slice(); for (const k of half) { const { e, sd, b, f, w, fed, ...y } = p.genes[k]; q.genes[k] = { ...y, a, c } } this.glance(p, half[0]); if (this.repair(q, 1.02 * p.T, half[0], 60)) { const z = this.act(a).inp?.length || this.act(p.genes[half[0]].a).inp?.length ? this.excess(q, 0.4) : q; if (this.score(z) < this.score(p) - 1) { p = z; more = true; break } } }
        half = half.slice(Math.ceil(half.length / 2)) }
        if (more) break }
    } } finally { this.leash = leash; this.look(p) } return p
  }
  /* A fight eats what lies there, the kind there is most of,""")
rep("""      if (S.tabbed !== best && S.count.forgo && S.rest === false && left > 0.3 && this.SUM >= 0 && thrives('tabs', 0.04, 0.2)) {""","""      if (S.solo_ !== best && S.count.forgo && left > 0.3 && thrives('sole', 0.03, 0.2)) {      // one action for all steps that train the same skill
        S.solo_ = best; const p = this.sole(best, Math.min(1.2, left), S.soles ||= new Set()), s = this.score(p); if (s < was - 1e-6) { best = p; S.vain.clear(); S.dry = 0 } if (Date.now() - t > 5 || s < was - 1e-6) { note('sole', was, this.score(best), t); if (log && s < was - 1) console.log('   sole', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); continue }
      }
      if (S.tabbed !== best && S.count.forgo && S.rest === false && left > 0.3 && this.SUM >= 0 && thrives('tabs', 0.04, 0.2)) {""")
rep("...this.T.step ? ['clearing'] : [], 'assay', 'ripen',","...this.T.step ? ['clearing'] : [], 'sole', 'assay', 'ripen',")
rep("tooled: [6, (p, s) => this.tooled(p, s)], lazy: [4, (p, s) => this.lazy(p, s)],","tooled: [6, (p, s) => this.tooled(p, s)], sole: [4, (p, s) => this.sole(p, s, S.soles ||= new Set())], lazy: [4, (p, s) => this.lazy(p, s)],")
rep("y = D.get(i) || [i, 0, 0, k, 0]; y[2] += d;","y = D.get(i) || [i, 0, 0, k, 0, new Map()], z = y[5].get(x.a) || [0, k, 0]; z[0] += d; if (d > z[2]) { z[2] = d; z[1] = k } y[5].set(x.a, z); y[2] += d;")
rep("return l.length ? this.rng.next() < 0.6 ? l[0] : this.rng.of(l) : null\n  }\n  /* plan p with what block k does","if (!l.length) return null; const y = this.rng.next() < 0.6 ? l[0] : this.rng.of(l); let r = this.rng.next() * y[2]; for (const z of y[5].values()) if ((r -= z[0]) <= 0) { y[3] = z[1]; break } return y      // (the longest block of one of the actions that do it)\n  }\n  /* plan p with what block k does")
open(f,'w').write(s); print('p60h ok')
