# p36c: prices that were worked out for a state with nearly the same experience are used again when a plan is mended (quote; until now only `during` did that), and what was found out about fights at some prices stays with those prices instead of being thrown away with every change
import sys
d = sys.argv[1]; p = d + '/planner.js'; s = open(p).read()
def r(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:60], s.count(a)); s = s.replace(a, b)
r("'finiteOpen', 'byItem_', 'age_']", "'finiteOpen', 'byItem_', 'age_', 'live_']")
r("PRICES.forEach((x, n) => { this[x] = l[n] }); this.live_.clear() }", """PRICES.forEach((x, n) => { this[x] = l[n] }) }
  /* prices of about the time of state st. Working them out takes longer than most tries to mend a plan: those of a state with nearly the same experience (near: how far apart all of it may be, far: how many times as much a single skill may have) that were worked out lately do as well */
  quote(st = this.start_, far = 3, near = 0.08) {
    const a = this.age(st), x = st.xp, L = this.tariffs_ ||= [], n = L.findIndex(y => { if (Math.abs(y.a - a) > near * Math.max(a, y.a)) return false; for (let s = 0; far < Infinity && s < x.length; s++) { const p = x[s] + 2000, q = y.x[s] + 2000; if (p > far * q || q > far * p) return false } return true })
    if (n >= 0) { const z = L[n]; if (n) { L.splice(n, 1); L.unshift(z) } this.priced(z.l) } else { const t = Date.now(); this.estimate(st); this.dear_ = Date.now() - t; L.unshift({ a, x: x.slice(), l: this.priced() }); if (L.length > 12) L.length = 12 }
  }""")
# all of them together are bounded, whatever prices they belong to
r("let S = this.live_.get(k); if (S) { this.live_.delete(k); this.live_.set(k, S); return S } const max = +process.env.LIVE || 100; if (this.live_.size >= max) this.live_.delete(this.live_.keys().next().value); S = { st, lvA,", "const M = this.live_, A = this.alive_ ||= new Map(); let S = M.get(k); if (S) { A.delete(S); A.set(S, M); return S } const max = +process.env.LIVE || 100; if (A.size >= max) { const [z, m] = A.entries().next().value; A.delete(z); m.delete(z.k) } S = { k, st, lvA,")
r("memo: new Map() }; this.live_.set(k, S);", "memo: new Map() }; M.set(k, S); A.set(S, M);")
# and they know which places are open: a fight whose place was closed for the state that was looked at first is no source, also not later when the place is open (the same levels and gear)
r("const M = this.live_, A = this.alive_ ||= new Map(); let S = M.get(k);", "for (const q of this.gates ||= [...new Map(this.T.acts.filter(a => a.kind === 'combat').flatMap(a => a.reqs).map(q => [q.join(), q])).values()]) k += this.has(st, q) ? 1 : 0; const M = this.live_, A = this.alive_ ||= new Map(); let S = M.get(k);")
r("    this.live_.clear(); this.finite = i =>", "    this.live_ = new Map(); this.finite = i =>")
r("{ was ||= this.priced(); this.estimate(s) } }      // far before", "{ was ||= this.priced(); this.quote(s) } }      // far before")
r("last = s; was ||= this.priced(); this.estimate(s); k = this.fix(pl, e) }", "last = s; was ||= this.priced(); this.quote(s); k = this.fix(pl, e) }")
r("else { this.estimate(s); at = t; kept.push([t, this.priced()]) } }", "else { this.quote(s, 3, big ? 0.03 : 0.08); at = t; kept.push([t, this.priced()]) } }")
open(p, 'w').write(s)
p = d + '/search.js'; s = open(p).read()
r("{ this.win = null; this.estimate(); return } const t = p.snap[k][0]", "{ this.win = null; this.quote(); return } const t = p.snap[k][0]")
r("this.win = [k, j]; this.estimate(p.snap[k][1]); this.pr_ = null", "this.win = [k, j]; this.quote(p.snap[k][1]); this.pr_ = null")
r("const was = this.priced(); this.estimate(en); const need", "const was = this.priced(); this.quote(en); const need")
r("const was = this.priced(), a = this.age(s), L = this.tariffs_ ||= [], z = L.find(y => Math.abs(y[0] - a) <= 0.08 * Math.max(a, y[0])); if (z) { L.splice(L.indexOf(z), 1); L.unshift(z); this.priced(z[1]) } else { const t = Date.now(); this.estimate(s); this.dear_ = Date.now() - t; L.unshift([a, this.priced()]); L.length = Math.min(L.length, 8) }", "const was = this.priced(); this.quote(s, Infinity)")
open(p, 'w').write(s); print('ok')
