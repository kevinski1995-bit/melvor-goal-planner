/* playx270.js: which kinds of items take the slots at the steps AT=k,k,.. (default: the step behind every purchase of slots): R = slots asked for, what a later step uses (with the last one), what stays by the rules. OUTS=<file>: the lists as JSON (by name of the step), B=<such a file>: only what the other plan does not hold at the step with the same name */
module.exports = ({ d, I, WT, WC, H, goalOf, out }) => {
  const E = process.env, G = goalOf(d.goals); WT.farm = d.state.farm || null; WT.found = d.state.found || null
  const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot ?? 1800; P.t0 = d.plan.begun || 0; P.estimate(); P.until = Infinity
  const g = d.plan.genes.map(x => WC.from(x)); P.sure = new WeakSet(g.filter(x => x.k === 'slots')); const p = P.plan(g); if (!P.repair(p, Infinity, 0, 2500)) return out('PLAN does not play', p.why && p.why.kind)
  const S = p.snap, N = p.genes.length, sh = s => String(s).replace(/melvor\w+:/g, ''), nm = k => { const x = p.genes[k]; return x ? x.k === 'do' ? sh(x.a) + ' > ' + sh((x.u || []).slice(0, 3).join(' ')) : x.k + ' ' + (x.n ?? x.g ?? '') : 'goal' }
  const R = P.room(p), A = p.kinds.slice(), last = P.usedAt_.slice(), floor = P.floor_.slice(); out('T', (p.T / H).toFixed(2), 'loot', P.loot, 'N', N, 'kinds', A.length)
  const ks = E.AT ? E.AT.split(',').map(Number) : p.genes.flatMap((x, k) => x.k === 'slots' ? [p.genes.findIndex((y, j) => j > k && y.k === 'do')] : []), all = {}, old = E.B ? JSON.parse(require('fs').readFileSync(E.B)) : null
  for (const k of ks) { if (!(k >= 0 && k < N)) continue
    const low = Float64Array.from(floor), gain = new Float64Array(A.length); for (let j = N - 1; j >= k; j--) { P.lower(p, j, A, low); if (j > k) P.amassed(p, j, A, gain) }
    const a = S[k][1], x = a.items, y = S[k + 1][1].items, L = []; A.forEach((i, z) => { const h = Math.max(x[i], y[i]), s = P.place[i]; if (!(h > 1e-9) || (last[i] < k || h <= low[z] + 1e-3) && (P.loot === Infinity || s >= 0 && !P.stack[i] || !P.stays(i, P.lasting(i, h, low[z], gain[z], a)))) return; L.push([sh(WT.items[i]), Math.round(h), last[i] > N ? 'stays' : last[i] === N ? 'goal' : last[i] < k ? 'loot' : last[i], last[i] >= k && last[i] < N ? nm(last[i]) : '']) })
    const key = nm(k); all[key] = L; out('AT', k, 'h', (S[k][0] / H).toFixed(1), key, '| asks', R[k], 'has', P.slots(a), 'bought', a.bank, '| counted', L.length, 'stays', L.filter(q => q[2] === 'stays').length, 'goal', L.filter(q => q[2] === 'goal').length, 'loot', L.filter(q => q[2] === 'loot').length, 'later', L.filter(q => q[2] >= 0).length)
    const o = old && old[key] && new Set(old[key].map(q => q[0])); if (E.B && !o) continue; if (!E.B && !E.V) continue
    for (const q of L) if (!o || !o.has(q[0])) out('  ', o ? '+' : ' ', q.join(' ')); if (o) { const me = new Set(L.map(q => q[0])); out('   other only:', old[key].filter(q => !me.has(q[0])).map(q => q[0]).join(' ')) }
  }
  if (E.OUTS) require('fs').writeFileSync(E.OUTS, JSON.stringify(all))
}
