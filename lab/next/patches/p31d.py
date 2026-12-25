# p31d.py <js folder>: outrun (a stored plan for a running game): a small gathering step of the first two days that stays gathers only what the steps behind it still use (103 shrimps for a training that is over and 6 for a fight: 6)
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
r("    }, out = new Set(), past = (y, j) => out.has(j) || (y.k === 'buy' ? !!S.own[y.g] : y.k === 'do' && y.a !== 'AGI' && y.u[0] !== 'have' && !this.earns(y.u) && y.u[0] !== 'goal' && rest(y, j) < 0.001)\n","    }, kept = new Map(), share = (y, j) => kept.has(j) ? kept.get(j)[0] : y.k === 'buy' ? +!S.own[y.g] : y.k === 'do' && y.a !== 'AGI' && y.u[0] !== 'have' && !this.earns(y.u) && y.u[0] !== 'goal' ? rest(y, j) : 1      // kept: of a small step the share that is still to be gathered, and up to how many\n")
r("    if (this.T.step) for (const k of this.specks(p).reverse()) { const i = p.genes[k].u[1], t = p.snap[k + 1][0] + 7200; let j = k + 1; while (j < p.genes.length && p.snap[j][0] <= t && !(p.uses[j].includes(i) && !past(p.genes[j], j))) j++; if (j >= p.genes.length || p.snap[j][0] > t) out.add(k) }\n",
"""    if (this.T.step) for (const k of this.specks(p).reverse()) {
      const i = p.genes[k].u[1], n = z => p.snap[z][1].items[i], t = p.snap[k + 1][0] + 7200, made = n(k + 1) - n(k); let less = 0, any = false; for (let j = k + 1; j < p.genes.length && p.snap[j][0] <= Math.max(t, 172800); j++) { if (n(j + 1) > n(j) + 0.1 * made) break; if (!p.uses[j].includes(i)) continue; const w = share(p.genes[j], j); less += Math.max(0, n(j) - n(j + 1)) * (1 - w); if (w > 0.001 && p.snap[j][0] <= t) any = true }
      const w = any && made > 0 ? Math.max(0, 1 - less / made) : 0; if (w < 0.98) kept.set(k, [w, p.genes[k].u[2] - less])
    }
""")
r("return genes.flatMap((x, k) => { if (out.has(k)) return []; if (x.k !== 'do'","return genes.flatMap((x, k) => { if (kept.has(k)) { const [w, n] = kept.get(k); return w < 0.001 ? [] : [{ ...x, u: ['have', x.u[1], n] }] } if (x.k !== 'do'")
r("go when what uses them within two hours is behind S, or goes as well: what is needed of them later is gathered where it is needed */","go when what uses them within two hours is behind S, or goes as well: what is needed of them later is gathered where it is needed. Those that stay gather less, by what such steps would use */")
open(f,'w').write(s)
