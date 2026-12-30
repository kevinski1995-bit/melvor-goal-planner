# p66a.py <js folder> (after p63a): less training on purpose when tablets in other steps bring the experience
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""  /* A skill whose long steps have no tablet yet when Summoning""","""  /* More experience of skill s at the end of plan p than the goal asks for: the steps that are there for it get shorter, the last ones first. A step that ends at a level does that by itself, but only for what comes before it, and one for a fixed time (it earns money as well) never does: tablets in
     another step then looked like no gain at all. What a tablet or a recipe later on asks for (need) stays. Returns the plan if it is better than p, else null */
  lessen(p, limit = p.T - 1, s = this.SUM, fixes = 40) {
    const N = p.genes.length, top = this.gXp[s]; let n = p.snap[N] ? p.snap[N][1].xp[s] - top : 0; if (!(top > 0) || !(n > 1000) || !(n > 5e-4 * top)) return null; const g = p.genes.slice(), mine = x => s === this.SUM ? this.rehearses(x) : x.k === 'do' && x.a !== 'AGI' && (x.u[0] === 'xp' && x.u[1] === s || x.u[0] === 'sec' && x.u[3] === 'xp' && x.u[4] === s); let need = 0, k0 = -1
    for (let k = N - 1; k >= 0 && n > 1; k--) {
      const x = g[k]; if (x.k !== 'do' || x.a === 'AGI') continue; const a = this.act(x.a); if (!mine(x)) { if (p.snap[k + 1][0] - p.snap[k][0] > 1) { if (a.skill === s) for (const z of a.reqs || []) if (z[0] === 0 && z[1] === s) need = Math.max(need, z[2]); if (s === this.SUM && a.combos && a.kind !== 'combat' && x.c && this.bare(p, k) < 0) for (const z of a.combos[x.c].tabs) need = Math.max(need, this.X(z[2])) } continue }
      const A = p.snap[k][1].xp[s], B = p.snap[k + 1][1].xp[s], made = B - A, d = Math.min(n, made, B - need); if (!(made > 1) || !(d > 1)) continue; const f = 1 - d / made; n -= d; k0 = k; if (f < 0.01) g.splice(k, 1); else g[k] = { ...x, u: x.u[0] === 'sec' ? [...x.u.slice(0, 2), x.u[2] * f, ...x.u.slice(3)] : [...x.u.slice(0, 2), x.u[2] >= top - 1 ? B - d : x.u[2] - d, ...x.u.slice(3)] }
    } if (k0 < 0) return null; const q = this.clone(p); q.genes = g; return this.repair(q, limit, k0, fixes) && this.score(q) < this.score(p) - 1e-6 ? q : null
  }
  /* A skill whose long steps have no tablet yet when Summoning""")
# put: a try may take longer at first, by what the training for Summoning may get shorter then
r("this.bold = true; let ok; try { ok = this.repair(q, (won || p).T, k, 60) } finally { this.bold = false } if (ok && this.score(q) < this.score(won || p) - 1e-6) { won = q; if (m === 1) paid = true }","this.bold = true; let ok; try { ok = this.repair(q, (won || p).T + room, k, 60); if (ok && room) q = this.lessen(q) || q } finally { this.bold = false } if (ok && this.score(q) < this.score(won || p) - 1e-6) { won = q; if (m === 1) paid = true }")
r("const M = no.get(x); M.add(c); let won = null, paid = false, near = null; for (const m of [0, 1, 2]) {","const M = no.get(x), room = long && gain > 0 ? Math.min(0.9 * spent(p), 1.5 * gain) : 0; M.add(c); let won = null, paid = false, near = null; for (const m of [0, 1, 2]) {")
r("if (!l) continue; const q = this.clone(p); q.genes.splice(k, 1, ...l); for (const y of l) if (y.a === x.a) no.set(y, new Set(M));","if (!l) continue; let q = this.clone(p); q.genes.splice(k, 1, ...l); for (const y of l) if (y.a === x.a) no.set(y, new Set(M));")
r("if (ok) { const y = this.forgo(this.excess(q, 0.3), 0.5, () => {}).p; if (this.score(y) < this.score(p) - 1e-6) won = y } } return won }","if (ok) { const y = this.forgo(this.excess(this.lessen(q) || q, 0.3), 0.5, () => {}).p; if (this.score(y) < this.score(p) - 1e-6) won = y } } return won }")
open(f,'w').write(s); print('ok')
