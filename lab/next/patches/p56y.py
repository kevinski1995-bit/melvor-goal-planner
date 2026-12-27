#!/usr/bin/env python3
"""p56y: js55x -> js55y. glance: prices of about the time of a block, one set for a stretch of the plan. harness of long plans block by block (16 at a time, the longest first) instead of a list of all of them"""
import sys, shutil, os
S, D = '/tmp/m17/js55x', '/tmp/m17/js55y'
if os.path.exists(D): shutil.rmtree(D)
shutil.copytree(S, D)
def r(f, a, b, n=1):
    p = D + '/' + f; t = open(p).read(); c = t.count(a)
    if c != n: sys.exit('%s: %d times %r' % (f, c, a[:90]))
    open(p, 'w').write(t.replace(a, b))
r('search.js', "    if (k === null || !p.snap[k]) { this.win = null; this.quote(); return }", "    this.glanced_ = null; if (k === null || !p.snap[k]) { this.win = null; this.quote(); return }")
r('search.js', "  /* a plan made for a new character, for a state in the middle of a game. Blocks that train", """  /* coarser and quicker than look: one set of prices for a whole stretch of the plan */
  glance(p, k) { this.win = null; this.quote(p.snap[k][1], Infinity, 0.25); const t = this.tariffs_[0]; if (this.glanced_ !== t) { this.glanced_ = t; this.pr_ = null } }
  /* a plan made for a new character, for a state in the middle of a game. Blocks that train""")
r('search.js', "const s = p.snap[k][1], e = p.snap[p.genes.length][1], D = p.snap[k + 1][0] - p.snap[k][0], was = this.tariff_; this.quote(s, Infinity, 0.25); if (this.tariffs_[0] !== was) { this.tariff_ = this.tariffs_[0]; this.pr_ = null } const cost", "const s = p.snap[k][1], D = p.snap[k + 1][0] - p.snap[k][0]; this.glance(p, k); const cost")
r('search.js', "q.genes[k] = z; this.quote(p.snap[k][1], Infinity, 0.25); if (this.repair(q, p.T - 1, k, 15)", "q.genes[k] = z; this.glance(p, k); if (this.repair(q, p.T - 1, k, 15)")
# harness: the list as before for shorter plans only
r('search.js', "      const wear = p => { let least = Math.max(900, Math.min(0.01 * p.T, 3600)); for (let n = 0;", """      const offers = (p, x, k) => { const a = this.act(x.a); if (a.kind !== 'combat' && !(a.combos && a.combos.length > 1)) return []; const l = a.kind === 'combat' ? this.extras_(p, k, 'fam').map(([t, z]) => [t, this.vary(this.vars[x.c || 0], z)]) : this.combos_(p, k), M = no.get(x), now = l.find(z => z[1] === (x.c || 0)), t0 = now ? now[0] : dur(p, k); return l.filter(([t, c]) => c !== (x.c || 0) && t0 - t > 60 && !M.has(c)).map(([t, c]) => [t0 - t, x, c]).sort((a, b) => b[0] - a[0]) }
      const put = (p, k, x, c) => { const M = no.get(x); M.add(c); let won = null; for (const l of [this.ownwares(p, k, c), [{ ...x, c, e: undefined }]]) { if (!l) continue; const q = this.clone(p); q.genes.splice(k, 1, ...l); for (const y of l) if (y.a === x.a) no.set(y, new Set(M)); if (this.repair(q, (won || p).T, k, 60) && this.score(q) < this.score(won || p) - 1e-6) won = q } return won }
      const dress = p => { let least = Math.max(900, Math.min(0.01 * p.T, 3600)), past = new WeakSet(), more = false; seen = true; while (Date.now() < end && some(p)) {      // a long plan: sixteen steps at a time, the longest first, each with the two best choices; then once more those that have others
        const O = p.genes.map((x, k) => k).filter(k => { const x = p.genes[k]; return x.k === 'do' && x.a !== 'AGI' && !mine(x) && !past.has(x) && dur(p, k) >= least }).sort((a, b) => dur(p, b) - dur(p, a)).slice(0, 16).sort((a, b) => a - b), L = []
        if (!O.length) { if (least > 1200) least = 1200; else if (more) { more = false; past = new WeakSet() } else break; continue }
        for (const k of O) { if (Date.now() > end) break; const x = p.genes[k]; past.add(x); if (!no.has(x)) no.set(x, new Set()); this.glance(p, k); const l = offers(p, x, k); L.push(...l.slice(0, 2)); if (l.length > 2) more = true } L.sort((a, b) => b[0] - a[0])
        for (const [, x, c] of L) { if (Date.now() > end || !some(p)) break; const k = p.genes.indexOf(x); if (k < 0) continue; this.glance(p, k); p = put(p, k, x, c) || p }
      } return p }
      const wear = long ? dress : p => { const least = Math.max(900, Math.min(0.01 * p.T, 3600)); for (let n = 0;""")
r('search.js', "        L.sort((a, b) => b[0] - a[0]); if (!L.length) { if (!long || least <= 1200) break; least = 1200; continue } for (const [, x, c] of long ? L : L.slice(0, 1)) { if (Date.now() > end || !some(p)) break; const k = p.genes.indexOf(x); if (k < 0) continue; n++; if (long) this.look(p, k); const M = no.get(x); M.add(c); let won = null; for (const l of [this.ownwares(p, k, c), [{ ...x, c, e: undefined }]]) { if (!l) continue; const q = this.clone(p); q.genes.splice(k, 1, ...l); for (const y of l) if (y.a === x.a) no.set(y, new Set(M)); if (this.repair(q, (won || p).T, k, 60) && this.score(q) < this.score(won || p) - 1e-6) won = q } if (won) p = won } if (!long) n--\n",
 "        L.sort((a, b) => b[0] - a[0]); if (!L.length) break; const [, x, c] = L[0]; p = put(p, p.genes.indexOf(x), x, c) || p\n")
r('search.js', "if (long) { p = this.serves(p); tries *= 10 } if (!some(p)) return p", "if (long) p = this.serves(p); if (!some(p)) return p")
print('js55y ok')
