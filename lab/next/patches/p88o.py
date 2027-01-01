import sys
d=sys.argv[1]; f=d+'/planner.js'; s=open(f).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# 110: what a way to money brings lies in the bank: a full one needs slots for it
sub("pl.moves_ = pl.funds = pl.dues = undefined; return pl }","pl.moves_ = pl.funds = pl.dues = pl.harvests_ = pl.spaces_ = undefined; return pl }")
sub("  /* kinds of things that a way y to `need` GP would put into the bank anew, each as far as it is to be expected */\n  novel(st, y, need) {","  /* kinds of things that a way y to `need` GP would put into the bank anew, each as far as it is to be expected (last, from: only those that may not be sold at once, or that a block from `from` on uses, whose last use is in `last`) */\n  novel(st, y, need, last = null, from = 0) {")
sub("if (q > 0 && st.items[i] < 1 && this.room_.has(i)) n += Math.min(1 - st.items[i], q) } return n\n  }\n","""if (q > 0 && st.items[i] < 1 && this.room_.has(i) && (!last || last[i] >= from || this.stays(i, q))) n += Math.min(1 - st.items[i], q) } return n
  }
  /* free: places in the bank that no block of the plan B from block j on needs, for every j; last: the last block that uses a kind */
  spaces(B) {
    if (B.spaces_) return B.spaces_; const N = B.genes.length, F = new Float64Array(N + 1).fill(Infinity), was = [this.raw_, this.floor_, this.usedAt_, this.twice_, this.dawn_]; this.usedAt_ = was[2].slice(); this.twice_ = null; let raw, last; try { this.room(B); raw = this.raw_; last = this.usedAt_ } finally { [this.raw_, this.floor_, this.usedAt_, this.twice_, this.dawn_] = was }
    for (let j = N - 1; j >= 0; j--) F[j] = Math.min(F[j + 1], B.genes[j].k === 'do' ? this.slots(B.snap[j][1]) - raw[j] : Infinity); return B.spaces_ = { free: F, last }
  }
  /* Ways l to `need` GP for block k of a plan that is made over, each with the price of the slots that what it brings would ask for: places that nothing behind the block needs are free, and what may be sold at once takes none. 0.4M GP from the
     Merchant brought six kinds of herbs into a full bank, and for slots for them another 41M GP were earned in 20 hours */
  stowed(pl, k, st, l, need) {
    const B = pl.from, N = B ? B.genes.length : 0; if (this.loot === Infinity || !(this.cushion > 0) || !B || !(B.snap.length > N) || !(need > 0) || l.length < 2) return l; this.room_ ||= new Set(this.lying)
    const at = B.at ||= new Map(B.genes.map((x, n) => [x, n])), g = pl.genes, p = this.slotp, own = g[k].k === 'slots', b = own ? g[k].n : st.bank; let j = k; while (j < g.length && !at.has(g[j])) j++; const jo = j < g.length ? at.get(g[j]) : N, R = this.spaces(B), free = own ? 0 : Math.max(0, R.free[jo] + st.bank - B.snap[jo][1].bank)
    let best = Infinity; return l.slice().sort((a, b) => a[1] - b[1]).map(y => { if (y[1] > 2 * best) return y; const n = Math.ceil(this.novel(st, y, need, R.last, jo) - free - this.give - 1e-6), c = n > 0 ? b + n < p.length ? y[1] * (1 + (p[b + n] - p[b]) / need) : 10 * y[1] : y[1]; if (c < best && y[2].every(q => this.has(st, q))) best = c; return c > y[1] ? [y[0], c, ...y.slice(2)] : y })
  }
""")
a="        if (x.k === 'glove') { const e = l.filter(y => { const c = y[0].combos && y[0].combos[y[3] || 0]; return !(c && c.use && c.use.includes(x.i)) }); if (e.length) l = e }"
sub(a,"        if (this.close) l = this.stowed(pl, k, st, l, amt - this.funds(st))\n"+a)
a="const l = u[0] === 'xp' ? this.src(s2, 'xp', u[1]) : u[0] === 'have' ? this.src(s2, 'item', u[1]) : u[0] === 'gp' ? this.src(s2, 'gp') : null; if (!l) { if (this.fresh_ && x.k === 'do' && u[0] === 'sec')"
sub(a,"const l = u[0] === 'xp' ? this.src(s2, 'xp', u[1]) : u[0] === 'have' ? this.src(s2, 'item', u[1]) : u[0] === 'gp' ? this.close ? this.stowed(pl, k, st, this.src(s2, 'gp'), u[2] - this.funds(s2)) : this.src(s2, 'gp') : null; if (!l) { if (this.fresh_ && x.k === 'do' && u[0] === 'sec')")
# the few slots that a running plan lacked were bought (85), and one more was missing later: that one came with a cushion of ten again
sub("      if (j < 0 && this.cushion > 0) {      // only a few more","      if ((j < 0 || this.close && this.lean_ && this.lean_.has(g[j])) && this.cushion > 0) {      // (or a purchase of only a few) only a few more")
sub("if (alone) (this.sure ||= new WeakSet()).add(own)","if (alone) { (this.sure ||= new WeakSet()).add(own); (this.lean_ ||= new WeakSet()).add(own) }")
sub("if (kept) this.sure.add(g[j - 1])","if (kept) { this.sure.add(g[j - 1]); if (this.lean_ && this.lean_.has(y)) this.lean_.add(g[j - 1]) }")
# 111: what lies there and is made once more later (makeroom) is there for so many pieces, whatever the stock is by then: 6 bones were missing, and the step fetched 306 of them from a Troll for 12 hours
sub("if (p >= 0) { g[p] = { ...g[p], u: ['have', i, Math.max(g[p].u[2], S[p + 1][1].items[i]) + q] }; from = Math.min(from, p) } else if (how) ins.push([u, { ...how, u: ['have', i, S[u][1].items[i] + q] }]); else continue;","if (p >= 0) { const n = S[p + 1][1].items[i] - S[p][1].items[i]; g[p] = { ...g[p], u: ['have', i, Math.max(g[p].u[2], S[p + 1][1].items[i]) + q] }; if (this.asks_ && n > 0) this.asks_.set(g[p], n + q); from = Math.min(from, p) } else if (how) { const b = { ...how, u: ['have', i, S[u][1].items[i] + q] }; if (this.asks_) this.asks_.set(b, q); ins.push([u, b]) } else continue;")
open(f,'w').write(s)
