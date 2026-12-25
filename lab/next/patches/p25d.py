# p25d.py <js dir>: vend: what is made anyway brings money, too (goods of blocks for experience, experience of blocks for money, gloves with charges)
import sys
D=sys.argv[1]
def edit(f,l):
    s=open(D+'/'+f).read()
    for a,b,n in l:
        assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(D+'/'+f,'w').write(s)
NEW=r"""  /* What is made anyway brings money, too: changes of plan p as [seconds it may save, name, change of a list of genes that returns the first block it touched].
     1. a block for experience whose goods nobody needs later works for money for a time (what it makes then may be sold);  2. a block for money gives way to an action whose experience is needed later;
     3. gloves with charges for the last part of a long block, paid with such goods, and less of what that part no longer uses up */
  vends(p) {
    const T = this.T, g = p.genes, N = g.length, S = p.snap, e = S[N][1], L = [], len = k => S[k + 1][0] - S[k][0], rest = new Float64Array(N), all = new Float64Array(N), sure = p.T * 2e-5 + 5
    for (let i = 0; i < this.nI; i++) {
      if (!(this.sell[i] > 0) || this.enough[i] !== Infinity || this.gItem[i] || /^(cleared|tasks|kills|pack|upgrade|currency)/.test(T.items[i])) continue; let low = e.items[i]
      for (let k = N; k > 0; k--) { const a = S[k - 1][1].items[i], b = S[k][1].items[i]; if (b > a) all[k - 1] += (b - a) * this.sell[i]; if (low > 0) { low = Math.min(low, b); if (a < low) { rest[k - 1] += (low - a) * this.sell[i]; low = a } } }
    }
    const M = []; g.forEach((x, k) => { if (x.k !== 'do' || !this.earns(x.u) || x.u[0] === 'goal' || !(len(k) > 1)) return; const v = this.funds(S[k + 1][1]) - this.funds(S[k][1]); if (v > 0) M.push([k, v, len(k)]) })
    const spare = x => x.k === 'do' && x.a !== 'AGI' && !x.h && !x.pin && !this.earns(x.u) && ['xp', 'mxp', 'sec', 'pool', 'fill'].includes(x.u[0]), open = k => rest[k] > 0 && spare(g[k]) && this.act(g[k].a).kind !== 'combat'
    const forSale = (h, k, most = Infinity) => { const x = h[k], f = Math.min(1, rest[k] / all[k], most / all[k]); h.splice(k, 1, { ...x, u: ['sec', 1, len(k) * f] }, ...(x.u[0] !== 'sec' ? [x] : f < 0.99 ? [this.bit(x, len(k) * (1 - f))] : [])) }
    for (let k = 0; k < N; k++) if (open(k) && len(k) > 10) { let q = rest[k], t = 0; for (const [m, v, d] of M) if (m > k && q > 0) { const y = Math.min(q, v); t += y / v * d; q -= y } if (t > sure) L.push([t, 'h' + k + g[k].a + rest[k].toPrecision(3), h => { forSale(h, k); return k }]) }
    for (const [m, v, d] of M) {
      if (d < Math.max(30, 1e-4 * p.T)) continue; const s = S[m][1], x = g[m], cost = this.costs(p, m), credit = l => { let c = 0; for (const [z, y] of l) c += Math.min(Math.max(0, y), Math.max(0, e.xp[z] - s.xp[z])) * (cost.xp.get(z) || 0); return c }, was = d - credit(T.skills.map((_, z) => [z, S[m + 1][1].xp[z] - s.xp[z]])), l = [], seen = new Set()
      for (const z of this.ready(s, this.src(s, 'gp'))) { const a = z[0], c = z[3] || 0; if (a.kind === 'combat' || a.key === x.a && c === (x.c || 0)) continue; const t = z[1] * v + this.ulock(s, z[2]); if (!(t < 4 * d)) continue; const r = this.rec(s, a, c, this.gearFor(s, a, c, ['gp', 0, 1])), w = r && this.value(r); if (!(w > 0)) continue; const n = v / w, net = t - credit([[a.skill, r.xp * n], ...r.xp2.map(([z, y]) => [z, y * n])]); if (net < was - sure) l.push([was - net, z, a.key]) }
      for (const [t, z, key] of l.sort((a, b) => b[0] - a[0])) { if (seen.has(key)) continue; seen.add(key); if (seen.size > 4) break; L.push([t, 'm' + m + key + v.toPrecision(3), h => { h[m] = this.do(z, x.u, x); return m }]) }
    }
    for (let j = 0; j < N; j++) {
      const x = g[j]; if (x.k !== 'do' || x.a === 'AGI' || x.h || !['xp', 'mxp', 'goal', 'sec', 'have'].includes(x.u[0]) || !(len(j) > Math.max(120, 3e-4 * p.T))) continue; const s = S[j][1], a = this.tier(s, x.a), cs = a.combos, d = len(j); if (!cs || a.kind === 'combat') continue; const plain = c => c.name.split('+').filter(w => !/_Gloves$/.test(w)).join('+'), old = cs[x.c || 0]; if (!old || old.use && old.use.length) continue
      cs.forEach((c, n) => {
        if (!c.use || !c.use.length || plain(c) !== plain(old) || !c.reqs.every(q => q[0] === 2 && c.use.includes(q[1]) || this.has(s, q))) return; const i = c.use[0], [, , per] = this.glove.get(i), price = this.glovePrice(s, i), gr = this.gearFor(s, a, n, x.u), r0 = this.rec(s, a, x.c || 0, gr), r1 = this.rec(s, a, n, gr), w = this.worth(a, r1, x.u) / this.worth(a, r0, x.u), q = -this.item(r1, i); if (!(w > 1.01) || !(q > 0)) return
        const cost = this.costs(p, j); let work = 1; for (const z of r0.neg) if (z !== r0.fd) work -= r0.iq[z] * this.price_(p, cost, r0.it[z], -r0.iq[z] * d); let pot = 0; const from = []; for (let k = j - 1; k >= 0; k--) if (open(k)) { pot += rest[k]; from.push(k) }
        const t1 = per / q, most = Math.ceil(d / w / t1 - 1e-6), gain = b => { const t = Math.min(d / w, b * t1); return t * (w - 1) * work - Math.max(0, b * price - pot) * cost.gp }, tries = new Set([1, 2, 3, 5, 8, 13, 21, 34, most, Math.floor(pot / price), Math.ceil(pot / price)].filter(b => b > 0 && b <= most && b < 300)), best = [...tries].map(b => [gain(b), b]).filter(z => z[0] > sure).sort((a, b) => b[0] - a[0]).slice(0, 3)
        for (const [t, b] of best) L.push([t, 'g' + j + '|' + n + '|' + b + '|' + d.toFixed(0), h => {
          const share = Math.min(1, b * t1 * w / d); let low = j; for (const [y] of a.inp || []) { let less = Math.max(0, S[j][1].items[y] - S[j + 1][1].items[y]) * share * (1 - 1 / w); for (let k = j - 1; k >= 0 && less > 1e-6; k--) if (h[k].k === 'do' && h[k].u[0] === 'have' && h[k].u[1] === y) { const was = S[k][1].items[y], n = Math.max(was, h[k].u[2] - less); less -= h[k].u[2] - n; h[k] = { ...h[k], u: ['have', y, Math.max(1e-3, n)] }; low = k } }
          const packs = Array.from({ length: b }, () => ({ k: 'glove', i })), on = { ...x, c: n }; h.splice(j, 1, ...(share > 0.98 ? [...packs, on] : [...packs, this.bit(on, 0.995 * d * share / w), x.u[0] === 'sec' ? this.bit(x, d * (1 - share)) : x])); let owe = b * price; for (const k of from) { if (owe <= 0) break; forSale(h, k, owe * 1.02); owe -= rest[k]; low = Math.min(low, k) } return low
        }])
      })
    } return L.sort((a, b) => b[0] - a[0])
  }
  /* tries them for up to secs seconds, the most promising first */
  vend(p, secs = 3, stat = this.vended = { tried: 0, ok: 0 }) {
    const end = Date.now() + 1000 * secs, vain = new Set(); let L = this.vends(p)
    while (L.length && Date.now() < end) { const z = L.shift(); if (vain.has(z[1])) continue; vain.add(z[1]); const q = this.clone(p), h = p.genes.slice(), from = z[2](h); q.genes = h; stat.tried++; if (!this.repair(q, p.T + 0.1 * Math.min(p.T, 10 * z[0]), from, 60)) continue; let b = q; if (this.score(b) > this.score(p) - 1e-6 || this.spilt(b) > 0.002 * b.T) { const y = this.excess(q, Math.max(0.05, Math.min(1, (end - Date.now()) / 1000))); if (this.score(y) < this.score(b)) b = y } if (process.env.VEND) console.log('   vend', z[1], 'hoped', z[0].toFixed(0), 'got', (this.score(p) - this.score(b)).toFixed(0)); if (this.score(b) < this.score(p) - 1e-6) { p = b; stat.ok++; L = this.vends(p) } }
    stat.left = L.length; return p
  }
"""
edit('search.js',[("  /* Steps with the same action one after the other as one step, wherever the plan gets no longer by it",NEW+"  /* Steps with the same action one after the other as one step, wherever the plan gets no longer by it",1)])
edit('search.js',[("excess: [0.8, (p, s) => this.excess(p, s)] }","excess: [0.8, (p, s) => this.excess(p, s)], vend: [1.2, (p, s) => this.vend(p, s)] }",1),("['cross', 0.015], ['excess', 0.02]])","['cross', 0.015], ['excess', 0.02], ['vend', 0.03]])",1)])
