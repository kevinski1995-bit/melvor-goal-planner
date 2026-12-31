#!/usr/bin/env python3
"""p78b: `sow` (js/search.js): with plots that grow herbs, brewing for the experience goes to the end of the plan, Merchant steps for herbs go, and the seeds that the plots lack to keep themselves up (about 25 of a kind) are got at the start.
Herblore 99 from kko's game: 575 -> 536 h in 3 s; no single change finds this"""
import sys
D=sys.argv[1]; n=0
def patch(name,l):
    global n; f=f'{D}/{name}'; s=open(f).read()
    for a,b,*c in l:
        c=c[0] if c else 1; assert s.count(a)==c,(name,s.count(a),a[:90]); s=s.replace(a,b); n+=1
    open(f,'w').write(s)
patch('planner.js',[("this.gene++; this.usl = []; if (g.k === 'cut') return t;","this.gene++; this.usl = []; if (g.k === 'cut') return t; if (g.k === 'sow') { if (st.items[g.i] < g.n - 1e-6) throw new Short(k, 'item', g.i, g.n - st.items[g.i]); return t }")])
patch('core.js',[("this.hour_ = this.past = undefined\n","this.hour_ = this.past = this.sows_ = undefined\n")])
patch('search.js',[
 ("  /* Summoning is best trained by the way:","""  /* the most seeds of herb z that have to be there at once until its plots have grown so many herbs: from mastery 60 on they bring back what they take */
  seedling(z, st, herbs) { const n0 = (st.fm || this.farm.start).n[z.j]; let n = n0, q = 0; do { if (z.Y.length <= n + 1) this.tended(z, n + 32); q = Math.max(q, z.B[n] - z.B[n0] + z.per); n++ } while (n < n0 + 6000 && z.Y[n] - z.Y[n0] < herbs); return q }
  /* Herbs come from the plots as well (T.farm), whatever the player does meanwhile: the later a potion is brewed, the more of it has grown, up to twelve times as much per harvest. So brewing for the experience goes to the end of the plan, steps that only gather herbs for it go
     (what is missing then is made up for), and the seeds that the plots lack until they keep themselves up are got at the very start (gene 'sow', only while this is tried: it asks for them). Also with the potion that pays the plots most for all levels above its own. No single change finds this. The best mixture counts */
  sow(p, secs = 4) {
    const F = this.farm, H = this.brewer; if (F === null || !F.start.f.length || !(p.snap.length > p.genes.length)) return p
    const g = p.genes, S = p.snap, N = g.length, end = Date.now() + 1000 * secs, dur = k => S[k + 1][0] - S[k][0], herb = a => { const z = (a.inp || []).find(z => this.leaf[z[0]]); return z ? z[0] : -1 }, top = this.gXp[H] || 0, no = this.sows_ ||= new Map()
    const B = [], M = new Set(), used = new Map(); let fetch = 0, brew = 0; g.forEach((x, k) => {
      if (x.k !== 'do' || x.a === 'AGI' || x.h === 1) return; const a = this.act(x.a), i = herb(a), u = x.u; if (a.skill === H && i >= 0) { if (u[0] === 'have' || this.earns(u) || dur(k) < 60) return; B.push(x); brew += dur(k); used.set(i, (used.get(i) || 0) + (S[k + 1][1].xp[H] - S[k][1].xp[H]) / a.xp * a.inp.find(z => z[0] === i)[1]); return }
      if (u[0] === 'have' && this.leaf[u[1]] || u[0] === 'sec' && u[1] === 0 && (u[3] === 'have' ? this.leaf[u[4]] : u.length === 3 && a.kind === 'thieving' && [...this.mains(x.a)].some(i => this.leaf[i]))) { M.add(x); fetch += dur(k) }
    }); if (!(brew > 1800)) return p
    const E = S[N][1], L = new Map(); this.glance(p, N - 1); for (const z of this.src(E, 'xp', H) || []) {      // the best potion of each herb, at the end of the plan: experience per herb, and what else it costs
      const a = z[0], i = herb(a), f = i >= 0 && F.of.get(i), b = L.get(i); if (!f || b && b.z[1] <= z[1]) continue; const r = this.at(this.ctx(E, a, z[3] || 0, []), E); let c = 1; for (const n of r.neg) if (r.it[n] !== i) c += -r.iq[n] * Math.min(1e9, this.mat[r.it[n]] ? this.mat[r.it[n]] * this.cg : this.ci[r.it[n]])
      L.set(i, { z, i, f, c: c / r.xp, x: r.xp / -this.item(r, i), need: (a.reqs.find(q => q[0] === 0 && q[1] === H) || [0, 0, 0])[2] })
    }
    const span = p.T - (fetch < 0.9 * p.T ? fetch : 0), room = F.start.f.length * span; for (const v of L.values()) { let n = 0, t = 0; while (t < room && n < 5000) { if (v.f.S.length <= n + 1) this.tended(v.f, n + 64); t += v.f.S[n++] } const xp = Math.min(top || 1e9, v.f.Y[n] * v.x); v.score = xp / (1 + xp * v.c / span) }
    const R = [...L.values()].sort((a, b) => b.score - a.score).slice(0, 3), rest = g.filter(x => !B.includes(x)), bare = rest.filter(x => !M.has(x)), Q = [], tails = [['', B, used]]
    if (top > 0 && !this.mg.length) for (const v of R) { const l = [], m = new Map(); for (const x of B) { const k = g.indexOf(x); if (S[k][1].xp[H] >= v.need) break; l.push(S[k + 1][1].xp[H] > v.need ? { ...x, u: ['xp', H, v.need], e: undefined } : x); const i = herb(this.act(x.a)); m.set(i, used.get(i) || 0) } l.push(this.do(v.z, ['xp', H, top])); m.set(v.i, Math.max(0, top - v.need) / v.x); tails.push([v.i, l, m]) }
    const seeds = m => { const l = []; for (const [i, q] of m) { const f = F.of.get(i); if (!f || !(q > 200)) continue; const n = Math.ceil(this.seedling(f, S[0][1], Math.min(q, 40000)) + this.saved(f)); if (n > S[0][1].items[f.seed]) l.push({ k: 'sow', i: f.seed, n }) } return l }
    for (const [keep, early] of [[false, true], [false, false], [true, true], [true, false]]) for (const [name, l, m] of tails) { const s = early ? seeds(m) : []; if (early && !s.length || keep && !M.size || !early && name !== '') continue; Q.push([name + '|' + early + '|' + keep, [...s, ...keep ? rest : bare, ...l]]) }
    let best = p; for (const [name, genes] of Q) {
      const t = Date.now(); if (t > end - 500) break; if (Math.abs(no.get(name) / p.T - 1) < 0.03) continue; no.set(name, p.T); const q = this.clone(p), bold = this.bold, due = this.due; q.genes = genes; this.bold = true; this.due = Math.min(due || Infinity, t + Math.max(2500, 0.5 * (end - t))); let ok = false; try { ok = this.repair(q, 1.4 * p.T, 0, 900) } finally { this.bold = bold; this.due = due } if (!ok) continue
      let z = q; if (z.genes.some(x => x.k === 'sow')) { z = this.plan(z.genes.filter(x => x.k !== 'sow')); if (!this.repair(z, Infinity, 0, 60)) continue } z = this.excess(z, 0.6); z = this.forgo(z, 1.2, () => {}).p; if (this.score(z) < this.score(best) - 1e-6) best = z
    } return best
  }
  /* Summoning is best trained by the way:"""),
 ("      if (S.sold !== best && left > 0.2 && (!S.calm && (S.count.vend","      if (this.farm !== null && S.sown !== best && left > 1.5 && S.count.forgo && thrives('sow', 0.06, 0.4)) {      // herbs: let the plots work, brew at the end\n        S.sown = best; const p = this.sow(best, Math.min(6, left)), s = this.score(p); if (s < was - 1e-6) best = S.sown = p; if (now() - t > 50 || s < was) { note('sow', was, this.score(best), t); if (log) console.log('   sow', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); continue }\n      }\n      if (S.sold !== best && left > 0.2 && (!S.calm && (S.count.vend"),
])
print('p78b',D,n)
