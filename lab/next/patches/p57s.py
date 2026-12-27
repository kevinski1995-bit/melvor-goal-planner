# p57s: a full bank and too little money. The purchase of slots before a block that works for money cannot be paid, a block for money goes in front of it, and that one asks for the same slots: 262 s without a first plan (roam1001 g0).
# Now: when the same purchase is asked for again, what the money is enough for goes in front of the block, and the rest of the cushion comes with the next purchase (see spent); if that is not enough for the block, the way to the money that brings the fewest new kinds is taken
import sys
d = sys.argv[1]
def rep(f, pairs):
    s = open(d + '/' + f, encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (f, s.count(a), a[:90])
        s = s.replace(a, b)
    open(d + '/' + f, 'w', encoding='utf8').write(s)
rep('planner.js', [
 ("c = (seen.get(id) || 0) + 1; seen.set(id, c); if (c > 2) e[0] = Math.max(0, e[0] - 2 ** Math.min(8, c - 2)); low_ = Math.min(low_, e[0]) }", "c = (seen.get(id) || 0) + 1; seen.set(id, c); const m = c > 1 ? this.sofar(pl, e[0], e[1]) : 0; if (m > 0) { e[4] = e[1]; e[1] = m } else if (c > 2) e[0] = Math.max(0, e[0] - 2 ** Math.min(8, c - 2)); low_ = Math.min(low_, e[0]) }"),
 ("for (const [j, n, set, q] of z.list.slice().reverse().sort((a, b) => b[0] - a[0])) { const y = g[j - 1];", "for (const [j, n, set, q, full] of z.list.slice().reverse().sort((a, b) => b[0] - a[0])) { const y = g[j - 1];"),
 ("n: n > y.n ? n + (this.again_ > 3 ? 3 : 0) : y.n,", "n: n > y.n ? n + (this.again_ > 3 && !full ? 3 : 0) : y.n,"),
 ("asked.set(id, m + 1); this.tight = m > 3; if (m > 300 &&", "asked.set(id, m + 1); this.tight = m > 3; if (m > 100 && (e.kind === 'bank' || e.kind === 'gp' && pl.genes[e.k] && pl.genes[e.k].k === 'slots')) { pl.why = e; return end(false) } if (m > 300 &&"),      # (slots and the money for them in a circle)
 ("    const a = rate(j), b = rate(k); return a > 0 && b > 0 && one / a < 0.9 * two / b\n  }\n", """    const a = rate(j), b = rate(k); return a > 0 && b > 0 && one / a < 0.9 * two / b
  }
  /* slots that the block k for money can have now of the n it asks for: what the money is enough for (0: all of them, or not even those it needs itself) */
  sofar(pl, k, n) {
    const x = pl.genes[k], s = pl.snap[k] && pl.snap[k][1], p = this.slotp; if (!x || x.k !== 'do' || x.u[0] !== 'gp' || !s) return 0; const f = this.funds(s), b = s.bank; if (f >= p[n] - p[b]) return 0; let m = b; while (m < n && p[m + 1] - p[b] <= f) m++; return m > b && m >= n - this.cushion ? m : 0
  }
  /* kinds of things that a way y to `need` GP would put into the bank anew, each as far as it is to be expected */
  novel(st, y, need) {
    const a = y[0], c = y[3] || 0, r = a.kind === 'combat' ? this.fight(st, a, undefined, undefined, undefined, null, c) : this.rec(st, a, c, this.gearFor(st, a, c, ['gp', 0, need])); if (!r || typeof r === 'string') return Infinity; const t = y[1] * need; let n = 0; for (let z = 0; z < r.n; z++) { const i = r.it[z], q = r.iq[z] * t; if (q > 0 && st.items[i] < 1 && this.room_.has(i)) n += Math.min(1 - st.items[i], q) } return n
  }
"""),
 ("        if (x.k === 'slots') { if (m.length) l = m; const b", "        if (x.k === 'slots') { if (m.length) l = m; if ((this.stuck_?.get(Math.round(pl.snap[k][0] / 600) + '|' + x.n) || 0) > 1) { this.room_ ||= new Set(this.lying); const e = l.slice().sort((a, b) => a[1] - b[1]).slice(0, 40).map(y => [this.novel(st, y, amt - this.funds(st)), y]), least = Math.max(0.05, 1.1 * Math.min(...e.map(q => q[0]))); if (least < Infinity) l = e.filter(q => q[0] <= least).map(q => q[1]) }      // (the block for that money has asked for these slots itself)\n          const b"),
])
