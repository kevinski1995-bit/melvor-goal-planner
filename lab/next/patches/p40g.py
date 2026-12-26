# p40g: a part of the agility course that another one replaces within a quarter of an hour is not built at all (first hours, in folded)
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("const x = G[k], [t, s] = S[k], d = S[k + 1][0] - t; if (!mine(x) || !(d > 0)) continue\n",
  "const x = G[k], [t, s] = S[k], d = S[k + 1][0] - t; if (raised(k) && !(this.goal.own || []).includes(x.g)) { let m = k + 1; while (m < G.length && S[m + 1] && S[m][0] - S[k + 1][0] < 900 && !(raised(m) && this.obstSlot[G[m].g] === this.obstSlot[x.g])) m++; if (m < G.length && S[m + 1] && S[m][0] - S[k + 1][0] < 900) cut.add(k); continue } if (!mine(x) || !(d > 0)) continue      // (a part of the course that another one replaces within a quarter of an hour: what it cost is saved)\n")
r("own = x => mine(x) && x.u[0] === 'xp' && !x.h && this.act(x.a).kind !== 'combat'\n",
  "own = x => mine(x) && x.u[0] === 'xp' && !x.h && this.act(x.a).kind !== 'combat', raised = k => G[k].k === 'buy' && this.obstSlot[G[k].g] >= 0 && !(S[k][1].bt[G[k].g] & 128) && (S[k + 1][1].bt[G[k].g] & 128) > 0\n")
r("The tiny steps of the first hours that another one can do as well:","The tiny steps of the first hours that another one can do as well (and parts of the course that are replaced at once):")
open(p,'w').write(s); print('p40g ok')
# .. and anywhere in a plan it counts as made for nothing (idle), so that excess takes it out
s=open(p).read()
r("    } return out.sort((a, b) => a[0] - b[0]).map(z => z.slice(1))\n",
  "    }\n    const next = [], cost = () => { let t = 0, v = 0; p.genes.forEach((x, k) => { if (x.k === 'do' && x.u[0] === 'gp') { t += p.snap[k + 1][0] - p.snap[k][0]; v += this.funds(p.snap[k + 1][1]) - this.funds(p.snap[k][1]) } }); return v > 0 ? t / v : 0 }; let each, dear = false; for (let k = N - 1; k >= 0; k--) {      // a part of the agility course that another one replaces within a quarter of an hour\n"
  "      const x = p.genes[k], n = x.k === 'buy' ? this.obstSlot[x.g] : -1; if (n < 0 || p.snap[k][1].bt[x.g] & 128 || !(p.snap[k + 1][1].bt[x.g] & 128)) continue; const m = next[n]; next[n] = k; if (m !== undefined && p.snap[m][0] - p.snap[k + 1][0] < 900 && dear && !(this.goal.own || []).includes(x.g)) out.push([k, x, null, Math.max(6, (this.funds(p.snap[k][1]) - this.funds(p.snap[k + 1][1])) * (each ??= cost()))])\n"
  "    } return out.sort((a, b) => a[0] - b[0]).map(z => z.slice(1))\n")
open(p,'w').write(s); print('p40g idle ok')
# .. and glove packs and material from the shop that are still there at the end
s=open(p).read()
r("    const next = [], cost = () => {",
  "    const lows = new Map(); for (const x of p.genes) if ((x.k === 'glove' || x.k === 'item') && x.i !== undefined && !/^(pack|cleared|tasks|kills|pet|upgrade):/.test(this.T.items[x.i]) && !this.isgear(x.i) && !this.gItem[x.i]) lows.set(x.i, Infinity)\n"
  "    const next = [], cost = () => {")
r("      const x = p.genes[k], n = x.k === 'buy' ? this.obstSlot[x.g] : -1; if (n < 0 ||",
  "      const x = p.genes[k], n = x.k === 'buy' ? this.obstSlot[x.g] : -1; if (x.k === 'do' && x.u[0] === 'gp' && p.snap[k + 1][0] - p.snap[k][0] > 1) dear = true; if (lows.size) { const B = p.snap[k + 1][1].items; for (const [i, v] of lows) if (B[i] < v) lows.set(i, B[i]) }\n"
  "      if ((x.k === 'glove' || x.k === 'item') && lows.has(x.i)) { const i = x.i, got = p.snap[k + 1][1].items[i] - p.snap[k][1].items[i], d = Math.min(got, lows.get(i) - (this.keep[i] < 1e17 ? this.keep[i] : 0)), v = this.funds(p.snap[k][1]) - this.funds(p.snap[k + 1][1]); if (got > 0 && v > 0 && d > 0.05 * got && (x.k === 'item' || d > 0.999 * got)) { lows.set(i, lows.get(i) - d); if (dear) out.push([k, x, d > 0.999 * got ? null : { ...x, n: x.n - d * 0.9999 }, Math.max(6, v * d / got * (each ??= cost()))]) } continue }      // (gloves and material bought in vain)\n"
  "      if (n < 0 ||")
r("      // a part of the agility course that another one replaces within a quarter of an hour\n      const x","      // a part of the agility course that another one replaces within a quarter of an hour; gloves and material from the shop that are left over. Where no step for money comes after it, it costs nothing\n      const x")
open(p,'w').write(s); print('p40g lows ok')
# .. these first, all at once: nothing else in the plan has to change for them
s=open(p).read()
r("const T0 = p.T, l = this.idle(p).filter(z => !no.has(z[0])).sort((a, b) => b[2] - a[2]); if (!l.length) break; if (",
  "const T0 = p.T, L0 = this.idle(p).filter(z => !no.has(z[0])).sort((a, b) => b[2] - a[2]), l = L0.filter(z => z[0].k === 'do'); if (!L0.length) break; if (l.length < L0.length) work(L0.filter(z => z[0].k !== 'do')); if (!l.length) { if (!(p.T < T0 - 30)) break; continue } if (")
open(p,'w').write(s); print('p40g sure ok')
