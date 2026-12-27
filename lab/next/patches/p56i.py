import sys
d=sys.argv[1]
def patch(f,l):
    s=open(f).read()
    for a,b in l:
        assert s.count(a)==1,(f,a[:80],s.count(a)); s=s.replace(a,b)
    open(f,'w').write(s)
patch(d+'/planner.js',[
("        if (g[k].k === 'item' && this.parcel(pl, k, st, amt)) return k\n","        if (g[k].k === 'item' && this.parcel(pl, k, st, amt)) return k; if (g[k].k === 'glove' && this.rounds(pl, z)) return k\n"),
("  /* does a pack of gloves i bring more than it costs in block x, which works for money?","""  /* Gloves with charges mostly pay for themselves as they wear out (Assistant Cook with Thieving Gloves makes 242'000 GP an hour and uses up 237'000). Of the packs in a row before a block that cannot all be paid (z: where the money ran out) those are bought that there is money for, or a few to start with, then
     the block goes on for as long as they last, and the rest asks for itself again. (9'500 charges at once took nine hours of Man, for a block that needed 3'600 of them) */
  rounds(pl, z, least = 900) {
    const g = pl.genes, on = z.on ?? z.k, x = g[on]; if (!x || x.k !== 'glove' || !pl.snap[on]) return false; const i = x.i; let j = on; while (j < g.length && g[j].k !== 'do') j++; const y = g[j]; if (!y || y.a === 'AGI') return false
    const st = pl.snap[on][1], a = this.tier(st, y.a), w = a.combos && a.combos[y.c || 0], n = this.glove.get(i)[2], price = this.glovePrice(st, i), u = y.u; if (a.kind === 'combat' || !w || !w.use || !w.use.includes(i) || !/^(xp|mxp|have|sec|gp|pool|goal|fill)$/.test(u[0])) return false
    const r = this.rec(st, a, y.c || 0, this.gearFor(st, a, y.c || 0, u)), use = r ? -this.item(r, i) : 0, own = this.earns(u), P = this.prices(st); if (!(use > 0)) return false; let v = r.gp; for (let m = 0; m < r.n; m++) { const h = r.it[m], q = r.iq[m]; if (q > 0 && (own || this.enough[h] < st.items[h] + 600 * q)) v += q * P[h] }
    const all = u[0] === 'sec' ? u[2] : u[0] === 'xp' ? (u[2] - st.xp[u[1]]) / Math.max(1e-9, this.xpr(a, r, u[1])) : u[0] === 'have' ? (u[2] - st.items[u[1]]) / Math.max(1e-9, this.item(r, u[1])) : Infinity, have = st.items[i], row = []; for (let m = on; m < j; m++) if (g[m].k === 'glove' && g[m].i === i) row.push(m)
    const most = Math.max(0, Math.ceil((1.35 * use * all - have) / n)); if (row.length > most) { for (const m of row.slice(most).reverse()) g.splice(m, 1); return true }      // (packs for later blocks: these ask for them themselves)
    const back = v / (use * price / n), D = Math.min(all, (have + row.length * n) / use); if (!(back > 0.25) || !(D > 1.5 * least)) return false; let c = 0      // back: what comes back of each GP;  D: seconds that all of them last;  c: packs that are bought before the first part
    if (!(have / use >= least)) { const N = 8, low = Math.abs(back - 1) < 1e-3 ? 1 / N : (back - 1) / (back ** N - 1); c = Math.max(1, Math.ceil((Math.min(1, Math.max(low, least / D)) * D * use - have) / n - 1e-6)); if (c > 0.8 * row.length) return false }
    let s = (have + c * n) / use, e; if (all < s + 300 && !((s = 0.7 * all) > least)) return false;      // (more is worn out than at the start of the block: the last pack is bought before its last part)
     if (u[0] === 'xp') e = { ...y, u: ['xp', u[1], st.xp[u[1]] + s * this.xpr(a, r, u[1])] }; else { e = this.bit(y, s); if (u[0] === 'sec') g[j] = this.bit(y, u[2] - s) }
    g.splice(c ? row[c - 1] + 1 : on, 0, e); return true
  }
  /* does a pack of gloves i bring more than it costs in block x, which works for money?"""),
])
patch(d+'/planner.js',[
("        for (const i of c.use) if (st.items[i] < 1) throw new Short(k, 'glove', i)\n","        for (const i of c.use) if (st.items[i] < 1) { const e = new Short(k, 'glove', i); e.at = st; e.sec = sec; throw e }\n"),
("case 'glove': { const x = g[k]; ","case 'glove': { const x = g[k]; if (this.runsout(pl, k, z)) return k; "),
("  /* Gloves with charges mostly pay for themselves as they wear out","""  /* The charges of block k are used up at z.at, and the block after the next packs goes on with the same: it ends there. More is worn out by the end of a block than at its beginning, so this is not known before (rounds) */
  runsout(pl, k, z) {
    const g = pl.genes, x = g[k], u = x.u; if (!(z.sec > 60) || !z.at || x.k !== 'do' || x.a === 'AGI' || u[0] !== 'sec' && u[0] !== 'xp') return false; let j = k + 1; while (j < g.length && g[j].k !== 'do') j++; const y = g[j]; if (!y || j === k + 1 || y.a !== x.a || (y.c || 0) !== (x.c || 0) || u[0] === 'xp' && !(y.u[0] === 'xp' && y.u[1] === u[1])) return false
    const a = pl.snap[k][1], h = z.at.items[z.what], b = a.items[z.what] - h, d = b > 1 ? 1.5 * (1.1 - h) * z.sec / b + 1e-3 : 5, v = u[0] === 'xp' ? z.at.xp[u[1]] - a.xp[u[1]] : 0; if (!(d < 0.5 * z.sec)) return false      // (one charge has to be left)
    g[k] = { ...x, u: u[0] === 'xp' ? ['xp', u[1], z.at.xp[u[1]] - v * d / z.sec] : ['sec', u[1], z.sec - d, ...u.slice(3)] }; return true
  }
  /* Gloves with charges mostly pay for themselves as they wear out"""),
])
patch(d+'/search.js',[
("const x = g[k], c = F[k] - F[k + 1]; if (x.k !== 'item' || !(x.n > 20) || !(c > 1e5) || this.gearItem[x.i] || this.eqItem[x.i]) continue; const i = x.i; let n =","const x = g[k], c = F[k] - F[k + 1]; if (x.k === 'glove' ? !(c > 1e4) : x.k !== 'item' || !(x.n > 20) || !(c > 1e5) || this.gearItem[x.i] || this.eqItem[x.i]) continue; const i = x.i; let n ="),
("if (d < 0) { if (g[z].k !== 'item') break; n -= d } continue }","if (d < 0) { if (g[z].k !== x.k) break; n -= d } continue }"),
("const W = F.slice(), need = new Float64Array(N + 1); W[N] -= this.goal.gp || 0","const W = F.slice(), need = new Float64Array(N + 1), worn = new Float64Array(N + 1), spent = t => { let z = 0; while (z < N && S[z + 1][0] <= t) z++; return z >= N ? worn[N] : worn[z] + (worn[z + 1] - worn[z]) * (t - S[z][0]) / Math.max(1e-9, S[z + 1][0] - S[z][0]) }; let hands = false, stuff = false; W[N] -= this.goal.gp || 0"),
("for (; z < e; z++) { W[z] += tied[z]; need[z] += top } } }","for (; z < e; z++) { W[z] += tied[z]; if (!this.glove.has(i)) need[z] += top } } if (this.glove.has(i)) { hands = true; for (let z = 0; z < N; z++) if (g[z].k === 'do') worn[z + 1] += Math.max(0, S[z][1].items[i] - S[z + 1][1].items[i]) * c } else stuff = true }\n    for (let z = 0; z < N; z++) worn[z + 1] += worn[z]      // worn: GP for the charges that are used up to then"),
("    for (const f of [0.08, 0.25]) {\n      const W1 = W.map((w, z) => w - f * need[z]), l = [];","    for (const [f, h] of [[0.08, 0.6], [0.25, 2], ...hands ? [[0.12, 1.1]] : [], ...hands && stuff ? [[1, 0.6]] : []]) {      // h: hours that gloves have to last to start with\n      const W1 = W.map((w, z) => w - f * need[z] - (hands && z < N ? spent(S[z][0] + 3600 * h) - worn[z] : 0)), l = [];"),
("const drop = new Set(), goes = x =>","const drop = new Set(), eats = x => (this.act(x.a).inp || []).some(y => price.has(y[0])) || ((this.act(x.a).combos || [])[x.c || 0]?.use || []).some(i => price.has(i)), goes = x =>"),
("if (x.k === 'item' && price.has(x.i)) return; if (x.k !== 'do' || x.a === 'AGI' || goes(x) < 0 || !(this.act(x.a).inp || []).some(y => price.has(y[0]))) { was = null; return }","if ((x.k === 'item' || x.k === 'glove') && price.has(x.i)) return; if (x.k !== 'do' || x.a === 'AGI' || goes(x) < 0 || !eats(x)) { was = null; return }"),
])
print('ok')
