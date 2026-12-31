# p84g: Denkfehler 42 (31.12.): a plan waited 14 h at the Merchant until the plots had enough Poraxx, brewed them, and trained Summoning for 12 h only after that. `whilst`: what comes after a wait for herbs and needs nothing that is brewed goes before it (0.2 s a try);
#       in `grind` (a job of its own, the first one where a plan waits), in `strive`, and for a running plan before it is shown (pmc182)
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
s = rd('search.js')
def r(x, y, n=1):
    global s
    assert s.count(x) == n, (s.count(x), x[:90]); s = s.replace(x, y)
new = r"""  /* steps that are there for herbs only and take long: what they wait for mostly grows on the plots meanwhile */
  waits_(p) { const l = []; if (this.farm !== null && this.brewer >= 0 && p.snap.length > p.genes.length) p.genes.forEach((x, k) => { if (x.k === 'do' && x.a !== 'AGI' && x.h !== 1 && (x.u[0] === 'have' && this.leaf[x.u[1]] || x.u[0] === 'sec' && x.u[3] === 'have' && this.leaf[x.u[4]]) && p.snap[k + 1][0] - p.snap[k][0] > 1200) l.push(k) }); return l }
  /* A plan waits for the plots, brews, and trains something else after that: the other training goes before the wait, with what is made for it, and the herbs grow meanwhile. It gives as much experience there as it did later; what is missing in the end is made up for */
  whilst(p, secs = 3) {
    const H = this.brewer, end = Date.now() + 1000 * secs; let best = p, on = this.waits_(p).length > 0
    for (let n = 0; on && n < 6 && Date.now() < end; n++) {
      on = false; const q = best, g = q.genes, S = q.snap, uses = q.uses || [], W = this.waits_(q).reverse(); for (const w of W) {
        for (let j = g.length - 1; j > w && Date.now() < end; j--) {
          const x = g[j]; if (x.k !== 'do' || x.a === 'AGI' || !(S[j + 1][0] - S[j][0] > 600) || this.act(x.a).skill === H || W.includes(j)) continue; const [u, i] = x.u; if (u !== 'xp' && u !== 'mxp' && u !== 'marks' && !(u === 'sec' && x.u[1] === 0 && x.u[3] !== 'have')) continue
          const M = new Set([j]), want = new Set(uses[j] || []), a = S[w][1]; for (let k = j - 1; k > w; k--) { const y = g[k]; if (y.k === 'do' && y.u[0] === 'have' && want.has(y.u[1]) && !this.leaf[y.u[1]] && this.act(y.a).skill !== H) { M.add(k); for (const z of uses[k] || []) want.add(z) } }
          const moved = [...M].sort((x, y) => x - y).map(k => { const y = g[k], [u, i, v] = y.u, f = u === 'xp' ? s => s.xp[i] : u === 'mxp' ? s => s.mxp[i] : u === 'marks' ? s => s.marks[i] : u === 'have' ? s => s.items[i] : null; return f ? { ...y, u: [u, i, Math.min(v, f(a) + Math.max(0, f(S[k + 1][1]) - f(S[k][1])) + (u === 'have' ? Math.max(0, f(S[k][1]) - f(a)) : 0)), ...y.u.slice(3)] } : y })
          const z = this.clone(q); z.genes = [...g.slice(0, w), ...moved, ...g.slice(w).filter((x, k) => !M.has(w + k))]; if (this.repair(z, best.T - 60, w, 200) && this.score(z) < this.score(best) - 60) { best = z; on = true; break }
        } if (on || Date.now() >= end) break
      }
    } return best
  }
"""
r("  /* the share of a plan that a thief of herbs is at work */\n", new + "  /* the share of a plan that a thief of herbs is at work */\n")
r("first: [...this.spare_(best) ? ['quaff'] : [], ...this.farm", "first: [...this.spare_(best) ? ['quaff'] : [], ...this.waits_(best).length ? ['whilst'] : [], ...this.farm")
r("const J = { quaff: [2, p => this.quaff(p)], ...this.farm !== null ? { sow:", "const J = { quaff: [2, p => this.quaff(p)], ...this.farm !== null ? { whilst: [2, (p, s) => this.whilst(p, Math.max(3, s))], sow:")
r("      if (S.quaffed !== best.genes && left > 0.2) {", "      if (this.farm !== null && S.idle !== best.genes && left > 0.2 && !(Math.abs(best.T / (S.idled || 0) - 1) < 0.005)) { S.idle = best.genes; S.idled = best.T; if (this.waits_(best).length) { const p = this.whilst(best, 2), s = this.score(p); if (s < was - 1e-6) { S.idle = (best = p).genes; S.vain.clear(); S.dry = 0 } note('whilst', was, this.score(best), t); if (s < was - 1e-6) continue } }      // waits for the plots with something behind them that could be done meanwhile\n      if (S.quaffed !== best.genes && left > 0.2) {")
wr('search.js', s)
