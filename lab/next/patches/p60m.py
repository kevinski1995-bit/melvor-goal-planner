#!/usr/bin/env python3
"""p60m.py <js dir>: fewer than ten places free at the start of a running game: the quickest way to money comes before everything else, and every slot is bought as soon as there is enough for it (kko, 29.12. 14:51 CET). What may go (quick to collect again, needed by no later step) is
sold first and does not count as taken: the mod does so as long as fewer than ten are free"""
import sys
d=sys.argv[1]; f=d+'/planner.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("""  /* slots that a running game wants to have bought before a block that lasts from t to e (this.slotsBy: [[time, slots], ..], see roomy in search.js) */
  slotsAt(t, e) { let n = 0; for (const [a, m] of this.slotsBy) if (m > n && (t >= a - 1 || e > a + Math.max(1800, 0.25 * a))) n = m; return n }
""","""  /* kinds that keep their place at every moment of a played plan once what may go is gone: what a later block uses, what is asked for, what stays by the rules. The last number is that at the end. The mod sells the rest as long as fewer places than
     the cushion are free, what is quickest to collect again first */
  keeping(pl) {
    const N = pl.genes.length, out = new Float64Array(N + 1); if (this.loot === Infinity || !(pl.snap.length > N)) return out; this.room(pl); const A = pl.kinds, last = this.usedAt_, low = Float64Array.from(this.floor_), H = this.hoards(), more = []; { const on = new Uint8Array(this.nI); for (const i of A) on[i] = 1; for (const i of this.lying) if (H[i] && !on[i]) more.push(i) }
    for (let k = N; k >= 0; k--) {
      if (k < N) this.lower(pl, k, A, low); const a = pl.snap[k][1], x = a.items, W = this.worn_.fill(0), sets = 1 + this.more.reduce((t, g) => t + a.own[g], 0); let n = 0
      for (let z = 0; z < A.length; z++) {
        const i = A[z], h = x[i], s = this.place[i]; if (!(h > 1e-9) || !H[i] && (last[i] < k || h <= low[z] + 1e-9) && (s >= 0 && !this.stack[i] || !this.stays(i, h))) continue; const q = h < 1 ? h : 1; n += q
        if (s >= 0 && (h <= 1 + 1e-6 || this.stack[i])) { const d = Math.min(q, this.holds[s] * (s === this.meals ? 1 : sets) - W[s]); if (d > 0) { W[s] += d; n -= d } }
      } for (const i of more) if (x[i] > 1e-9) n += Math.min(1, x[i]); out[k] = n
    } return out
  }
  /* what the mod keeps although no step needs it: the harvest of the fields, and of the plain weapons and armour the player has two of each sort (place, kind of attack): the best that can be worn now and the best of all */
  hoards() {
    const s0 = this.start_, T = this.T, by = new Map(); if (this.hoard_ && this.hoard_[0] === s0) return this.hoard_[1]; const H = Uint8Array.from(T.items, id => /_Herb$|:(Potatoes|Onions|Cabbage|Tomatoes|Sweetcorn|Strawberries|Watermelon|Snape_Grass|Carrot|Cherry|Apple)$/.test(id) ? 1 : 0)
    for (const e of T.eq) { if (!(s0.items[e.i] >= 1) || this.prize[e.i] || this.stack[e.i]) continue; const k = e.slot + '|' + (e.atype || ''), r = e.reqs.reduce((m, [s, q]) => s >= 0 && q > m ? q : m, 0), now = e.reqs.every(([s, q]) => !(s >= 0) || s0.xp[s] >= this.X(q) - 1e-6), z = by.get(k) || { all: null, now: null }; if (!z.all || r > z.all[0]) z.all = [r, e.i]; if (now && (!z.now || r > z.now[0])) z.now = [r, e.i]; by.set(k, z) }
    for (const z of by.values()) for (const w of [z.all, z.now]) if (w) H[w[1]] = 1; this.hoard_ = [s0, H]; return H
  }
  /* slots that a running game wants to have bought before a block that lasts from t to e (this.slotsBy: [[time, slots, 1: hardly any later], ..], see roomy and upfront in search.js) */
  slotsAt(t, e) { let n = 0; for (const [a, m, firm] of this.slotsBy) if (m > n && (t >= a - 1 || e > a + (firm ? Math.max(300, 0.05 * a) : Math.max(1800, 0.25 * a)))) n = m; return n }
""")
rep("""tardySlots(pl) { return this.slotsBy.some(([a, m]) => { const k = pl.snap.findIndex(z => z[1].bank >= m); return k >= 0 && pl.snap[k][0] > a + Math.max(3600, 0.5 * a) }) }""",
"""tardySlots(pl) { return this.slotsBy.some(([a, m, firm]) => { const k = pl.snap.findIndex(z => z[1].bank >= m); return k >= 0 && pl.snap[k][0] > a + (firm ? Math.max(300, 0.05 * a) : Math.max(3600, 0.5 * a)) }) }""")
open(f,'w').write(s)

f=d+'/search.js'; s=open(f).read()
# roomy: counted without what may go; the slots of the beginning (upfront) stay
rep("""stat = this.early_ = { from: p.T, to: p.T, tried: 0, bought: [], open: false }; this.slotsBy = null; if (!this.under""","""stat = this.early_ = { from: p.T, to: p.T, tried: 0, bought: [], open: false }, fore = this.fore || null; this.slotsBy = fore ? [fore] : null; if (fore) by.push(fore); if (!this.under""")
rep("""const g = p.genes.slice(); for (let j = g.length - 1; j >= 0; j--) if (g[j].k === 'slots' && g[j].q) { const d = pr""","""const g = p.genes.slice(), mine = x => x.k === 'slots' && x.q && !(fore && x.n <= fore[1]); for (let j = g.length - 1; j >= 0; j--) if (mine(g[j])) { const d = pr""")
rep("""for (const l of [g, p.genes.filter(x => !(x.k === 'slots' && x.q))])""","""for (const l of [g, p.genes.filter(x => !mine(x))])""")
rep("""off = Math.max(0, (this.occ || 0) - this.filled(this.start_)), full = k => this.filled(p.snap[k][1]) + off, money""","""off = Math.max(0, (this.occ || 0) - this.filled(this.start_)); let of_ = null, keep_ = null; const full = k => { if (of_ !== p) { of_ = p; keep_ = this.keeping(p) } return keep_[k] + off }, money""")
rep("""  /* Plan q is plan p with slots that are bought earlier:""","""  /* The quickest way to the money for slots until n are bought: a goal of its own from the start, with a purchase as soon as there is enough for the next one (not more often than every ten minutes). { genes, at: which of them are the purchases,
     by: [[seconds, slots], ..] } */
  foremoney(n, secs = 1.5) {
    const s0 = this.start_, pr = this.slotp, b0 = s0.bank, M = this.fores_ ||= new Map(), old = M.get(n); if (old && old.s0 === s0 && old.loot === this.loot) return old.w
    const none = { xp: [], items: [], mxp: [], fill: [], own: [], buy: [] }, Q = new this.constructor(this.T, { ...this.goal, ...none, gp: pr[n] - pr[b0], label: 'fore' }, this.rng.int(1e9), this.copy(s0)); Q.brim.set(this.brim); Q.t0 = this.t0; Q.enough = this.enough; Q.keep = this.keep.slice(); Q.loot = this.loot; Q.cushion = this.cushion; Q.lease = 400; Q.slims = false; Q.estimate()
    Q.due = Date.now() + 3000 * secs; let p = null; try { p = Q.launch(0.6 * secs, 400, []); if (p) p = Q.strive(p, 0.4 * secs) } catch (e) { if (!(e instanceof Short)) throw e } let w = null; if (p) {
      const g = [], at = [], by = []; let m = b0; w = { genes: g, at, by, T: p.T }
      for (let k = 0; k < p.genes.length; k++) {
        const x = p.genes[k], [a, A] = p.snap[k], [b, B] = p.snap[k + 1], f0 = Q.funds(A), f1 = Q.funds(B), when = j => f1 > f0 ? a + (b - a) * Math.max(0, pr[j] - pr[b0] - f0) / (f1 - f0) : a; if (x.k !== 'do') { g.push(x); continue } let last = a
        while (m < n && f1 >= pr[m + 1] - pr[b0] - 1) { let j = m + 1; while (j < n && f1 >= pr[j + 1] - pr[b0] - 1 && when(j + 1) - last < 600) j++; const t = when(j); if (t > last + 1e-6) g.push({ ...x, u: ['gp', 0, pr[j] - pr[m]] }); at.push(g.length); g.push({ k: 'slots', n: j, q: 1 }); by.push([t, j]); m = j; last = t }
        if (m < n && b - last > 1) g.push(x.u[0] === 'sec' ? { ...x, u: ['sec', x.u[1], b - last, ...x.u.slice(3)] } : x.u[0] === 'gp' ? { ...x, u: ['gp', 0, f1 - pr[m] + pr[b0]] } : { ...x })
      } if (!by.length) w = null
    } M.set(n, { s0, loot: this.loot, w }); return w
  }
  /* "Ich moechte sicherstellen dass anfangs immer die effizienteste geldmachmethode verwendet wird um 10 inventarplaetze an platz zu schaffen" (kko, 29.12. 14:51 CET). A running game with fewer places free than the cushion, once what may go is gone:
     the quickest way to money stands before everything else in the plan until that many are free (what it brings along and what has to stay counts, too), every slot is bought as soon as there is enough for it. It takes at most `share` of the plan (in a
     short one fewer slots), nothing at all under two hours. this.fore: [time, slots, 1], from then on no change of the plan may put these purchases off (tardySlots). Costs next to nothing for a plan that begins like that */
  upfront(p, secs = 3, share = 0.1) {
    const C = this.cushion, G = this.goal, pr = this.slotp, stat = this.fronts = { from: p.T, to: p.T, n: 0, free: 0, why: '' }, no = why => { stat.why = why; this.fore = null; return p }, some = l => !!l && l.length > 0
    if (!this.under || !(this.loot < Infinity) || this.lease || this.given_ || !(p.snap.length > p.genes.length) || !(C > 0)) return no('new'); if (!(p.T > 7200)) return no('short'); if (!['xp', 'items', 'mxp', 'own', 'fill', 'buy'].some(k => some(G[k]))) return no('money')
    const b0 = p.snap[0][1].bank, off = Math.max(0, (this.occ || 0) - this.filled(this.start_)), free = (q, k) => this.slots(q.snap[k][1]) - this.keeping(q)[k] - off, when = (q, n) => q.snap.findIndex(z => z[1].bank >= n), most = share * p.T, was = this.slotsBy
    stat.free = free(p, 0); if (!(stat.free < C - 1e-6)) return no('free'); let n = b0 + Math.ceil(C - stat.free - 1e-6), q = p
    /* the plan without its own purchases of these slots, and without the money that was made for them */
    const rest = (q, m) => { const g = q.genes, out = new Set(), to = new Map(); for (let j = 0; j < g.length; j++) { if (g[j].k !== 'slots') continue; const a = q.snap[j][1].bank, b = q.snap[j + 1][1].bank; if (g[j].n <= m) out.add(j); if (!(a < m) || !(b > a)) continue; const d = pr[Math.min(b, m)] - pr[a]; let i = j - 1; while (i >= 0 && g[i].k !== 'do') i--; if (i < 0 || g[i].u[0] !== 'gp' || out.has(i)) continue; const u = (to.get(i) ?? g[i].u[2]) - d; if (u > q.snap[i][1].gp + 1) to.set(i, u); else out.add(i) }
      return g.map((x, j) => to.has(j) ? { ...x, u: ['gp', x.u[1], to.get(j)] } : x).filter((_, j) => !out.has(j)) }
    for (let turn = 0; turn < 4; turn++) {
      const w = this.foremoney(Math.min(n, pr.length - 1), secs / 3); if (!w) return no('no way'); let h = w.by.length - 1; while (h >= 0 && w.by[h][0] > most) h--; if (h < 0) return no('dear'); const [t, m] = w.by[h], k = when(q, m)
      this.fore = [t, m, 1]; this.slotsBy = [this.fore, ...(was || []).filter(z => z[1] > m && !z[2])]
      if (!(k >= 0 && q.snap[k][0] <= t + Math.max(300, 0.05 * t))) {
        const l = rest(q, m), lead = () => w.genes.slice(0, w.at[h] + 1).map(x => ({ ...x })); let r = this.plan([...lead(), ...l]), ok = this.repair(r, Infinity, 0, 300); if (!ok && this.slotsBy.length > 1) { this.slotsBy = [this.fore]; r = this.plan([...lead(), ...l]); ok = this.repair(r, Infinity, 0, 300) }
        if (!ok) { stat.why = r.why; this.slotsBy = was; return no(r.why || 'none') } q = r.genes.length > 300 ? this.excess(r, 0.2 * secs) : this.forgo(r, 0.2 * secs, () => {}).p
      } const j = when(q, m), f = free(q, j); stat.n = m - b0; stat.free = f; stat.to = q.T; stat.time = q.snap[j][0]; if (h < w.by.length - 1 || f >= C - 1e-6 || !(m + 1 < pr.length)) break; n = m + Math.ceil(C - f - 1e-6)
    } return q
  }
  /* Plan q is plan p with slots that are bought earlier:""")
# the first hours on their own (outset): the slots of the beginning keep their time
rep("""Q.occ = this.occ; Q.slims = false; Q.block = mite; Q.due = this.due; Q.part_ = true;""","""Q.occ = this.occ; Q.fore = this.fore; Q.slims = false; Q.block = mite; Q.due = this.due; Q.part_ = true;""")
rep("""this.slotsBy = Q.slotsBy.map(([, n]) => [when(ways[0], n), n])""","""this.slotsBy = Q.slotsBy.map(z => z[2] ? z : [when(ways[0], z[1]), z[1]])""")
rep("""this.slotsBy = this.slotsBy.map(([, n]) => [when(best, n), n]); return best }""","""this.slotsBy = this.slotsBy.map(z => z[2] ? z : [when(best, z[1]), z[1]]); return best }""")
rep("""by: this.slotsBy && this.slotsBy.map(([, n]) => [when(best || ways[0], n), n])""","""by: this.slotsBy && this.slotsBy.map(z => z[2] ? z : [when(best || ways[0], z[1]), z[1]])""")
open(f,'w').write(s)
f=d+'/core.js'; s=open(f).read(); rep('      this.deferred = this.sheds =','      this.fore = this.fores_ = this.fronts = this.hoard_ = this.deferred = this.sheds ='); open(f,'w').write(s); print('p60m ok')
