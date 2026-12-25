# js27d = js27b + z: a block for experience sells what it makes and no later block needs. Gene field z = {a: the action it is meant for, l: [[item, pieces that stay], ..]}; the time and the experience of the block stay the same.
import sys; D = sys.argv[1]
def load(n):
    global f, s; f = D + '/' + n; s = open(f).read()
def save(): open(f, 'w').write(s)
def rep(a, b, n=1):
    global s; c = s.count(a); assert c == n, (c, a[:90]); s = s.replace(a, b)
load('planner.js')
rep("t = this.perform(st, t, g, k, limit, out); const f = st.free, a = s0.items, b = s0.free; for", "t = this.perform(st, t, g, k, limit, out); if (g.z && g.z.a === g.a) this.peddle(st, g.z.l, s0.items); const f = st.free, a = s0.items, b = s0.free; for")
rep("const b = this.was_ ||= new Float64Array(N); for (let i = 0, f = st.free; i < N; i++) b[i] = it[i] - f[i]; t = this.perform(st, t, g, k, limit, out); for (let i = 0, f = st.free; i < N; i++)",
    "const b = this.was_ ||= new Float64Array(N), w = g.z && g.z.a === g.a ? it.slice() : null; for (let i = 0, f = st.free; i < N; i++) b[i] = it[i] - f[i]; t = this.perform(st, t, g, k, limit, out); if (w) this.peddle(st, g.z.l, w); for (let i = 0, f = st.free; i < N; i++)")
rep("""  perform(st, t, g, k, limit, out) {
""", """  /* goods that are held back because they have a use somewhere in the game, not because of the goal (all others are for sale anyway) */
  wared() { return this.wares_ ||= Uint8Array.from(this.T.items, (n, i) => this.sell[i] > 0 && this.enough[i] === Infinity && !this.gItem[i] && !/^(cleared|tasks|kills|pack|upgrade|currency|pet|skill|town):/.test(n) ? 1 : 0) }
  /* a block that sells what no later block needs: of what it has made since `was`, l says how many pieces stay, the rest is for sale */
  peddle(st, l, was) { const W = this.wared(), it = st.items; for (let i = 0; i < this.nI; i++) { if (!W[i] || !(it[i] > was[i] + 1e-9)) continue; let x = it[i] - was[i]; for (const z of l) if (z[0] === i) { x -= z[1]; break } if (x > 1e-9) this.mine(st, i, st.free[i] + x) } }
  perform(st, t, g, k, limit, out) {
""")
# goods(): only the cache by now
a = s.index("  /* what every block of plan p makes that is left over at its end, in GP: [left over, all that it makes] by block."); b = s.index("  /* a block for experience: it may work for money for a time */", a)
s = s[:a] + """  /* what is known about plan p as it was played last (eased) */
  goods(p) { const N = p.genes.length, e = p.snap[N], c = p.goods_; return c && c.end === e && c.n === N ? c : p.goods_ = { end: e, n: N } }
  /* What every block of plan p makes that no later block uses: null or {l: pieces of each kind that have to stay, v: GP for the rest}, by block. What is made of the stock from before the plan stays (kko 23.12.: that is never turned into money) */
  surplus(p) {
    const N = p.genes.length, S = p.snap, e = S[N], c = p.over_; if (c && c.end === e && c.n === N) return c.l
    const g = p.genes, W = this.wared(), used = new Map(), out = new Array(N).fill(null), may = g.map(x => x.k === 'do' && x.a !== 'AGI' && !x.h && !(this.earns(x.u) && x.u.length < 5)); p.uses.forEach((l, k) => { for (const i of l || []) if (W[i]) { const m = used.get(i); if (m) m.push(k); else used.set(i, [k]) } })
    for (let i = 0; i < this.nI; i++) if (W[i]) {      // from the end to the start: how much of what is held back is never touched again. A piece that a block needs without using it up (a staff, a tool) stays, and what a block is there for, too
      const u = used.get(i); let q = u ? u.length - 1 : -1, low = e[1].hold[i], b = low, y = e[1].items[i]; for (let k = N - 1; k >= 0; k--) {
        const s = S[k][1], a = s.hold[i], z = s.items[i]; if (low > b) low = b; if (q >= 0 && u[q] === k) { while (q >= 0 && u[q] === k) q--; low = Math.min(low, Math.max(0, a - 1), Math.max(0, b - 1)) }
        const n = y - z, x = b > a + 1e-9 ? Math.max(0, low - a) : 0; if (n > 1e-9 && may[k]) (out[k] ||= []).push([i, n, g[k].u[0] === 'have' && g[k].u[1] === i ? 0 : Math.max(0, n - Math.max(0, b - a)) + x]); if (x > 0) low = a; b = a; y = z }
    }
    const old = this.start_.old || this.start_.items, O = []; for (let i = 0; i < this.nI; i++) if (old[i] > 1e-9 && this.enough[i] === Infinity) O.push([i, old[i]])
    const kept = O.length ? new Float64Array(N) : null; for (const [i, n] of O) { let left = n; for (let k = 0; k < N && left > 1e-9; k++) { const d = S[k][1].items[i] - S[k + 1][1].items[i]; if (!(d > 1e-9) || g[k].k !== 'do') continue; kept[k] = Math.max(kept[k], Math.min(1, left / d)); left -= d } }      // kept: the share of a block that uses up old stock
    for (let k = 0; k < N; k++) if (out[k]) { let v = 0; const l = []; for (const [i, n, x] of out[k]) { const y = kept ? Math.min(x, n * (1 - kept[k])) : x; if (y > 0.001 * n) { v += y * this.sell[i]; if (n - y > 1e-6 * n) l.push([i, n - y]) } else l.push([i, 1e15]) } out[k] = v > 0 ? { l, v } : null }
    p.over_ = { end: e, n: N, l: out }; return out
  }
  /* the same goods for sale, give or take a little */
  samez(a, b) { if (!a || !b) return !a && !b; if (a.a !== b.a || a.l.length !== b.l.length) return false; const m = new Map(a.l); return b.l.every(([i, n]) => m.has(i) && Math.abs(m.get(i) - n) <= 0.002 * n) }
  /* Item e.what is missing, and blocks before it have put it up for sale: more of it stays there, the last one first, but not before a block that fills up to an amount of it (that one would make less). Returns the first block that was changed, -1: there is none, or it brings more than it takes to make it again */
  retain(pl, e) {
    const g = pl.genes, i = e.what; if (!this.wared()[i] || this.apart(g[e.k]) || !(this.sell[i] * this.cg < 1.5 * this.unit(i))) return -1; const at = pl.from && pl.from.at; let n = e.amt * 1.002 + 1e-3, low = -1
    for (let k = e.k - 1, stop = false; k >= (this.floor || 0) && n > 0 && !stop; k--) { const x = g[k], z = x.z; stop = x.k === 'do' && x.u[0] === 'have' && x.u[1] === i; if (!z || z.a !== x.a) continue; const made = pl.snap[k + 1][1].items[i] - pl.snap[k][1].items[i]; if (!(made > 1e-9)) continue; const y = z.l.find(w => w[0] === i), has = y ? y[1] : 0, more = Math.min(n, made - has); if (!(more > 1e-6 * made)) continue; const o = g[k] = { ...x, z: { a: z.a, l: [...z.l.filter(w => w !== y), [i, has + more]] } }; if (at && at.has(x)) at.set(o, at.get(x)); n -= more; low = k }
    return low
  }
""" + s[b:]
a = s.index("  /* a block for experience: it may work for money for a time */"); b = s.index("  /* ways to money (src) by what they cost less the training they save", a)
s = s[:a] + """  /* Money is missing (z): goods that blocks before it make anyway and nobody needs later pay for it, as far as they go (known from the plan this one is made from). Returns the first block that was changed, -1: there are none */
  tap(pl, z) {
    const B = pl.from, g = pl.genes; if (!B || !(B.snap.length > B.genes.length)) return -1; const L = this.surplus(B), at = B.at ||= new Map(B.genes.map((x, k) => [x, k])); let owe = z.amt * 1.01 + 1, low = -1; { const p = g[z.k - 1]; if (p && p.k === 'do' && p.u[0] === 'gp') { const [t0, a] = pl.snap[z.k - 1], [t1, b] = pl.snap[z.k], made = this.funds(b) - this.funds(a); if (made > 0 && owe * (t1 - t0) <= 1800 * made) return -1 } }      // (the block for money that stands there goes on for a while)
    const c = []; for (let k = z.k - 1; k >= (this.floor || 0); k--) { const x = g[k]; if (x.z && x.z.a === x.a || x.k !== 'do') continue; const j = at.get(x), s = j === undefined ? null : L[j]; if (s && s.v * this.cg > 5) c.push([s.v, k, j, s]) } c.sort((a, b) => b[0] - a[0])
    for (const [v, k, j, s] of c) { if (owe <= 0) break; const x = g[k]; g[k] = { ...x, z: { a: x.a, l: s.l } }; at.set(g[k], j); owe -= v; low = low < 0 ? k : Math.min(low, k) } return low
  }
""" + s[b:]
rep("if (e.kind === 'gp' && pl.from && (k = this.tap(pl, e)) >= 0) continue; const asker", "if (e.kind === 'gp' && pl.from && (k = this.tap(pl, e)) >= 0 || e.kind === 'item' && (k = this.retain(pl, e)) >= 0) continue; const asker")
rep("|| this.earns(x.u) !== this.earns(y.u)) return null\n", "|| this.earns(x.u) !== this.earns(y.u) || !this.samez(x.z, y.z)) return null\n")
save()
load('search.js')
rep("L = [], len = k => S[k + 1][0] - S[k][0], [rest, all] = this.goods(p), sure = p.T * 2e-5 + 5", "L = [], len = k => S[k + 1][0] - S[k][0], sure = p.T * 2e-5 + 5; this.goods(p)")
rep("const open = k => rest[k] > 0 && this.toils(g[k]), own = new Map(),", "const own = new Map(),")
a = s.index("    const forSale = (h, k, most = Infinity) =>"); b = s.index("    for (const [m, v, d, was] of M) {", a); s = s[:a] + s[b:]
rep("    for (let j = 0; j < N; j++) {\n      const x = g[j]; if (x.k !== 'do' || x.a === 'AGI' || x.h || !['xp'", "    const slack = new Float64Array(N + 1); slack[N] = this.funds(e); for (let k = N - 1; k >= 0; k--) slack[k] = Math.min(slack[k + 1], this.funds(S[k][1]))      // money that no later purchase needs\n    for (let j = 0; j < N; j++) {\n      const x = g[j]; if (x.k !== 'do' || x.a === 'AGI' || x.h || !['xp'")
rep(" let pot = 0; const from = []; for (let k = N - 1; k >= 0; k--) if (k !== j && open(k)) { pot += rest[k]; if (k < j) from.push(k) }", " const pot = slack[j]")
rep(" let owe = b * price; for (const k of from) { if (owe <= 0) break; forSale(h, k, owe * 1.02); owe -= rest[k]; low = Math.min(low, k) } return low", " return low")
rep("""     1. a block for experience whose goods nobody needs later works for money for a time (what it makes then may be sold);  2. a block for money gives way to an action whose experience is needed later;
     3. gloves with charges for the last part of a long block, paid with such goods, and less of what that part no longer uses up */""", """     1. goods that blocks make anyway and nobody needs later pay for something (hawk);  2. a block for money gives way to an action whose experience is needed later;  3. gloves with charges for the last part of a long block, and less of what that part no longer uses up */""")
rep("  /* tries them for up to secs seconds, the most promising first */\n", """  /* The blocks `pick` of plan p sell what they make and no later block needs (surplus): changes the list of genes h (made from the genes of p), returns the first block that is different. `gone`: what is newly for sale so far; a block that fills up to an amount of it has to make that much less */
  hawk(p, h, pick) {
    const L = this.surplus(p), g = p.genes, N = g.length, S = p.snap, at = p.at ||= new Map(g.map((x, k) => [x, k])), gone = new Map(), W = this.wared(), sel = new Set(pick); let low = N; for (let k = 0; k < N; k++) {
      const x = g[k]; if (x.k !== 'do' || x.a === 'AGI') continue; const s = sel.has(k) ? L[k] : null; let y = h[k]
      if (s) { const z = { a: x.a, l: s.l }, m = new Map(s.l), o = x.z && x.z.a === x.a ? new Map(x.z.l) : null, a = S[k][1].items, b = S[k + 1][1].items; y = { ...y, z, ...(this.earns(x.u) ? { u: ['sec', 0, ...x.u.slice(2)] } : {}) }; for (let i = 0; i < this.nI; i++) if (!this.earns(x.u) && W[i] && b[i] > a[i] + 1e-9) { const n = b[i] - a[i], d = Math.max(0, n - (m.get(i) || 0)) - (o ? Math.max(0, n - (o.get(i) || 0)) : 0); if (d) gone.set(i, (gone.get(i) || 0) + d) } }
      if (x.u[0] === 'have' && gone.get(x.u[1]) > 1e-3) y = { ...y, u: ['have', x.u[1], Math.max(1e-3, x.u[2] - gone.get(x.u[1]))] }
      if (y !== h[k]) { h[k] = y; at.set(y, k); if (k < low) low = k }
    } return low
  }
  /* seconds that a block for money costs: without the training that it saves later on, and without what it does for a mastery that the goal asks for */
  netcost(p, k) {
    const x = p.genes[k], [t0, a] = p.snap[k], [t1, b] = p.snap[k + 1], d = t1 - t0, w = x.a === 'AGI' ? null : this.act(x.a), z = w && w.m >= 0 ? this.goal.mxp.find(z => z[0] === w.m) : null; let c = d; this.T.skills.forEach((_, s) => { const y = b.xp[s] - a.xp[s]; if (y > 0) c -= this.eased(p, k, s, y) })
    if (z) { const y = b.mxp[w.m] - a.mxp[w.m], u = Math.min(z[1], b.mxp[w.m]) - a.mxp[w.m]; if (y > 0 && u > 0) c = Math.min(c, d * (1 - 0.95 * u / y)) } return c
  }
  /* The same plan in other words: a block for money that is worth it as training alone becomes training that sells all it makes (money from elsewhere must not make it shorter), and one that runs for a time gets its amount as the end */
  reword(p) {
    this.goods(p); const S = p.snap, at = p.at ||= new Map(p.genes.map((x, k) => [x, k])); let low = -1; const h = p.genes.map((x, k) => {
      if (x.k !== 'do' || !this.earns(x.u) || x.u[0] === 'goal' || x.a === 'AGI') return x; const w = this.act(x.a), d = S[k + 1][0] - S[k][0], all = { a: x.a, l: [] }, own = w.kind === 'combat' || (w.inp || []).length || this.supplies(w, x.c || 0).some(i => !this.glove.has(i)); let y = x      // own: it uses only what was made for it
      if (x.u.length === 5 && !own) y = { ...x, u: ['sec', 0, ...x.u.slice(2)], z: all }
      else if (!own && w.skill >= 0 && d > 1 && this.netcost(p, k) < 0.4 * d) { const m = w.m, z = m >= 0 && this.goal.mxp.some(z => z[0] === m && z[1] > S[k + 1][1].mxp[m] - 1) && S[k + 1][1].mxp[m] > S[k][1].mxp[m] + 1; y = { ...x, u: z ? ['mxp', m, S[k + 1][1].mxp[m]] : ['xp', w.skill, S[k + 1][1].xp[w.skill]], z: all } }
      else if (x.u[0] === 'sec') y = { ...x, u: ['gp', 0, this.funds(S[k + 1][1])] }
      if (y !== x) { at.set(y, k); if (low < 0) low = k } return y })
    if (low < 0) return p; const q = this.clone(p); q.genes = h; q.snap.length = low + 1; return this.repair(q, p.T + 60, low, 20) ? q : p
  }
  /* tries them for up to secs seconds, the most promising first */
""")
rep("const end = Date.now() + 1000 * secs, all = p => this.vends(p).concat(this.doles(p)).sort((a, b) => b[0] - a[0]); let L = p.moves_ ||= all(p)", "const end = Date.now() + 1000 * secs, all = p => this.vends(p).concat(this.doles(p)).sort((a, b) => b[0] - a[0]); if (!p.worded) { const q = this.reword(p); if (process.env.VEND && q !== p) console.log('   reword', (p.T / 3600).toFixed(2), '->', (q.T / 3600).toFixed(2)); p = q; p.worded = true } let L = p.moves_ ||= all(p)")
rep("if (this.score(b) < this.score(p) - 1e-6) { p = b; stat.ok++; L = p.moves_ = all(p) } }", "if (this.score(b) < this.score(p) - 1e-6) { p = b; stat.ok++; L = p.moves_ = all(p) } }")
rep("const w = this.meant(x.u)[0]; if (/^(mxp|pool|fill)$/.test(w) || w === 'xp' && trained.has(this.act(x.a).skill)) return; const v = this.funds(S[k + 1][1]) - this.funds(S[k][1]); if (!(v > 0)) return; let c = len(k); T.skills.forEach((_, z) => { const y = S[k + 1][1].xp[z] - S[k][1].xp[z]; if (y > 0) c -= this.eased(p, k, z, y) }); M.push([k, v, len(k), c]) })", "const w = this.meant(x.u)[0]; if (/^(mxp|pool|fill)$/.test(w) || w === 'xp' && trained.has(this.act(x.a).skill)) return; const v = this.funds(S[k + 1][1]) - this.funds(S[k][1]); if (!(v > 0)) return; M.push([k, v, len(k), this.netcost(p, k)]) })")
rep("    for (const [m, v, d, was] of M) {\n", """    const Z = this.surplus(p), more = Z.map((s, k) => { if (!s) return 0; const x = g[k], z = x.z && x.z.a === x.a ? x.z.l : null; let v = s.v; if (z) { v = 0; const o = new Map(z), a = S[k][1].items, b = S[k + 1][1].items; for (const [i, n] of s.l) if (o.has(i)) v += Math.max(0, Math.min(b[i] - a[i], o.get(i)) - n) * this.sell[i]; for (const [i, n] of z) if (!s.l.some(w => w[0] === i)) v += Math.max(0, Math.min(b[i] - a[i], n)) * this.sell[i] } return v }), late = []      // more: GP for goods that lie unused and are not for sale yet
    for (const [m, v, d, was] of M) {      // goods that blocks before it make anyway and nobody needs later pay for it
      if (was < sure) continue; const l = []; for (let k = 0; k < m; k++) if (more[k] * this.cg > 1) l.push(k); if (!l.length) continue; late.push([m, v, was]); l.sort((a, b) => more[b] - more[a]); let sum = 0; const pick = []; for (const k of l) { if (sum >= v) break; pick.push(k); sum += more[k] }
      const t = was * Math.min(1, sum / v); if (t > sure) L.push([t, 's' + m + '|' + pick.length + '|' + v.toPrecision(3), h => this.hawk(p, h, pick), 60 + 3 * pick.length])
    }
    if (late.length > 1) { const pick = [], m = late[late.length - 1][0]; let sum = 0, t = 0; for (let k = 0; k < m; k++) if (more[k] * this.cg > 1) pick.push(k); let j = 0; for (const [m, v, was] of late) { for (; j < m; j++) sum += more[j]; const y = Math.min(sum, v); t += was * y / v; sum -= y } if (t > sure) L.push([t, 'sall|' + pick.length, h => this.hawk(p, h, pick), 400]) }      // all of them at once
    for (const [m, v, d, was] of M) {\n""")
rep("if (!this.repair(q, p.T + 0.1 * Math.min(p.T, 10 * z[0]), from, 60)) {", "if (!this.repair(q, p.T + 0.1 * Math.min(p.T, 10 * z[0]), from, z[3] || 60)) {")
# knit: the goods of two steps that become one
rep("flag(x) !== flag(y) || y.u[0] === 'pool'", "flag(x) !== flag(y) || !x.z !== !y.z && !(q.snap[k + 1][0] - q.snap[k][0] < 60 || q.snap[k][0] - q.snap[k - 1][0] < 60) || y.u[0] === 'pool'")
rep("...(x.h && y.h ? { h: 1 } : { h: undefined }),", "...(x.h && y.h ? { h: 1 } : { h: undefined }), z: this.zsum(x, y),")
save()
load('planner.js')
rep("  /* the same goods for sale, give or take a little */\n", """  /* what two blocks with the same action sell as one: what one of them keeps, the other one's goods do not make up for */
  zsum(x, y) { const a = x.z && x.z.a === x.a ? x.z : null, b = y.z && y.z.a === y.a ? y.z : null; if (!a && !b) return undefined; if (!a || !b) return a || b; const m = new Map(a.l); for (const [i, n] of b.l) m.set(i, (m.get(i) || 0) + n); return { a: a.a, l: [...m] } }
  /* the same goods for sale, give or take a little */
""")
save()
load('convert.js')
rep("...(g[7] ? { sd: g[7].map(k => this.T.tiers[k][0]) } : {}) }", "...(g[7] ? { sd: g[7].map(k => this.T.tiers[k][0]) } : {}), ...(g[10] ? { z: { a, l: g[10].map(([i, n]) => [this.I.get(i), n ?? 1e15]) } } : {}) }")
rep("while (l.length > 4 && !l[l.length - 1]) l.pop(); return l", "if (g.z && g.z.a === g.a) { l.push(0, 0, g.z.l.map(([i, n]) => n < 1e14 ? [T.items[i], n] : [T.items[i]])); return l } while (l.length > 4 && !l[l.length - 1]) l.pop(); return l")
save()
