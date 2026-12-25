# p29n.py <js dir>: a block for mastery or experience that lacks dear material first uses up what lies around for other recipes of the same thing (32 kinds of fish make a Wolf tablet: half of them were there, and 38 h went into more whales)
import sys
d = sys.argv[1] + '/'; f = d + 'planner.js'; s = open(f).read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:70], s.count(a)); s = s.replace(a, b)
rep("        if (this.close && this.pulled_ && g[k] && this.fairly(pl, st, what, amt) > 600) { const y = this.recast(", "        if (this.close && this.pulled_ && g[k] && this.fairly(pl, st, what, amt) > 600) { const e = this.scraps(pl, k, st, what, amt); if (e) return ins([e]); const y = this.recast(")
rep("  /* the block of plan B that brings item i most quickly, -1: none does */", """  /* Block k trains a mastery (or a skill) and lacks amt of a dear material: another recipe of the same thing that lives, for a while, on what lies around and no later block counts on. A block of its own before k, null: there is none */
  scraps(pl, k, st, what, amt) {
    const x = pl.genes[k], B = pl.from, [kind, to, end] = x.u || NONE_; if (x.k !== 'do' || x.a === 'AGI' || x.h || kind !== 'mxp' && kind !== 'xp' || !B || !(B.snap.length > B.genes.length)) return null; const own = this.tier(st, x.a), w = end - (kind === 'xp' ? st.xp : st.mxp)[to]; if (own.kind === 'combat' || own.kind === 'course' || !(w > 0) || kind === 'mxp' && own.m !== to) return null
    const per = (a, r) => kind === 'mxp' ? r.mxp : this.xpr(a, r, to), rate = (a, c) => { const r = this.rec(st, a, c, this.gearFor(st, a, c, x.u)); return r && per(a, r) > 0 ? r : null }, r0 = rate(own, x.c || 0); if (!r0) return null; const t0 = w / per(own, r0), held = this.heldby(pl, k + 1, -2), uses = new Map(); for (const n of r0.neg) uses.set(r0.it[n], -r0.iq[n] * t0); const dear = this.fairly(pl, st, what, amt) / Math.max(1, uses.get(what) || amt) * (uses.get(what) || amt)
    let best = null; for (const [a, rq] of kind === 'mxp' ? this.T.acts.filter(a => a.m === to && a.kind !== 'combat' && a.kind !== 'course').map(a => [a, a.reqs]) : (this.src_.xp.get(to) || NONE_).filter(z => !z[3]).map(z => [z[0], z[2]])) {
      if (a === own || a.kind === 'combat' || a.kind === 'course' || !(a.inp || NONE_).length || !rq.every(q => this.has(st, q))) continue; const r = rate(a, 0); if (!r) continue; const t = w / per(a, r); if (t > 1.5 * t0) continue; let f = 1, any = false
      for (const n of r.neg) { const i = r.it[n], q = -r.iq[n] * t; if (this.mat[i] || i !== what && (uses.get(i) || 0) >= 0.9 * q) continue; any = true; f = Math.min(f, Math.max(0, st.items[i] - (held.get(i) || 0)) / q) } if (!any || !(f * t > 60) || !(f > 0.02) || f * (t - t0) > 0.5 * f * dear) continue
      const v = f * (dear - (t - t0)); if (!best || v > best[0]) best = [v, a, f * t] }
    return best ? { ...this.do(best[1], ['sec', 0, 0.999 * best[2], kind, to], x), ...(x.p === undefined ? {} : { p: x.p }) } : null
  }
  /* the block of plan B that brings item i most quickly, -1: none does */""")
open(f, 'w').write(s)
