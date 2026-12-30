# p69a.py <js folder>: a piece of equipment or a purchase that helps comes as soon as the levels it asks for are there, also in the middle of a step (the Ring of Wealth of the Court Jester at Thieving 81, not only after all 88 hours with Bob the Farmer)
import sys
d=sys.argv[1]
f=d+'/search.js'; s=open(f).read()
a="  hoist(p, secs = 2) {"
assert s.count(a)==1
new='''  /* What helps and asks for a level that the plan reaches by the way (the Ring of Wealth of the Court Jester: Thieving 81) comes as soon as that level is there: in front of the next step that it helps, or in the middle of the step that reaches it. hoist tries places without
     looking at the level: too early the plan has to train for it, and right behind the level it often began a few seconds behind. Called again it goes on; what did not go is tried again when the plan has changed */
  seize(p, secs = 1.5) {
    const T = this.T, end = Date.now() + 1000 * secs, M = this.seized_ ||= new WeakMap(), stat = this.seizes_ ||= { tried: 0, ok: 0, s: 0, log: null }; if (!(p.snap.length > p.genes.length)) return p
    for (let turn = 0; turn < 20 && Date.now() < end; turn++) {
      let any = false; for (const e of this.tardy(p, 40, 0, Date.now() + Math.max(200, 0.3 * (end - Date.now())))) {
        if (Date.now() > end) break; if (e.j < 1 || !(e.all > 120)) continue; const S = p.snap, G = p.genes, x = G[e.j], was = M.get(x); if (was && Math.abs(was / p.T - 1) < 0.01) continue
        const a = x.k === 'do' ? this.act(x.a) : null, need = (x.k === 'buy' ? [...T.boosts[x.g].reqs, ...T.boosts[x.g].anc.flatMap(o => T.boosts[o].reqs)] : a ? [...a.reqs, ...a.combos?.[x.c || 0]?.reqs || []] : this.shop.get(x.i)?.[3] || []).filter(q => q[0] === 0), met = st => need.every(q => st.xp[q[1]] >= q[2])
        let k = e.j; while (k > 0 && met(S[k - 1][1])) k--; const y = k > 0 ? G[k - 1] : null, tries = [], rest = G.filter((z, n) => n !== e.j), next = e.at.find(z => z[0] >= k); if (next) tries.push([next[0], null])
        if (y && y.k === 'do' && y.a !== 'AGI' && y.u[0] !== 'goal' && S[k][0] - S[k - 1][0] > 900 && e.at.some(z => z[0] === k - 1)) { const A = S[k - 1][1], B = S[k][1], q = need.filter(q => A.xp[q[1]] < q[2]).reduce((b, q) => { const f = (q[2] - A.xp[q[1]]) / Math.max(1, B.xp[q[1]] - A.xp[q[1]]); return !b || f > b[0] ? [f, q] : b }, null); if (q && q[0] < 0.95) tries.unshift([k - 1, q]) }      // the step that reaches it: up to the level, then what helps, then the rest
        let best = null; for (const [i, q] of tries) {
          if (Date.now() > end) break; const g = rest.slice(), z = this.clone(p); let ok = false, D = 0; if (q) { D = S[i + 1][0] - S[i][0]; const t = y.u[0] === 'sec' ? { ...y, u: [...y.u.slice(0, 2), D * (1 - q[0]), ...y.u.slice(3)] } : { ...y }; g.splice(i, 1, { ...y, u: ['xp', q[1][1], q[1][2] + 0.001] }, x, t) } else g.splice(i, 0, x)
          z.genes = g; stat.tried++; ok = this.repair(z, p.T + Math.min(3600, Math.max(60, e.all)), i, 40); if (!ok) { stat.log && stat.log(e, i, q, 'no ' + (z.why && z.why.kind)); continue } let w = this.tighten(z, 1); if (this.score(w) > this.score(z)) w = z; const v = this.excess(w, 0.25); if (this.score(v) < this.score(w)) w = v; stat.log && stat.log(e, i, q, z.T, w.T); if (this.score(w) < this.score(best || p) - 1e-3) best = w }
        if (best) { stat.ok++; stat.s += p.T - best.T; p = best; any = true; break } M.set(x, p.T)
      } if (!any) break
    } return p
  }
'''
s=s.replace(a,new+a); open(f,'w').write(s); print('ok')
