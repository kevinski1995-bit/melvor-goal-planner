import sys
D=sys.argv[1]
p=D+'/planner.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# Denkfehler 84: a block with tablets of Salamander for experience lacked 17'800 bars, and for 28 h tablets of Devil were made in its place, as if the tablets of Salamander were worth nothing: 150'000 of them were missing later on (all99m, two places, 55 to 60 h).
# What another recipe does not bring and later blocks count on is a loss of it
r("""    let best = null; for (const [a, rq] of kind === 'mxp' ? this.T.acts.filter(a => a.m === to && a.kind !== 'combat' && a.kind !== 'course').map(a => [a, a.reqs]) : (this.src_.xp.get(to) || NONE_).filter(z => !z[3]).map(z => [z[0], z[2]])) {""",
"""    const N = B.genes.length, jo = (B.at ||= new Map(B.genes.map((z, n) => [z, n]))).get(x), side = []; if (jo !== undefined) { const a = B.snap[jo][1].items, b = B.snap[jo + 1][1].items, e = B.snap[N][1].items; for (const i of r0.it) if (b[i] - a[i] > 1e-6) side.push([i, b[i] - a[i] - e[i], b[i] - a[i]]) } else for (let n = 0; n < r0.n; n++) if (r0.iq[n] > 0) side.push([r0.it[n], Math.min(r0.iq[n] * t0, (held.get(r0.it[n]) || 0) - st.items[r0.it[n]]), r0.iq[n] * t0])
    for (const z of side) z.push(z[1] > 1e-6 ? this.fairly(pl, st, z[0], z[1]) / z[1] : 0); const lost = f => { let v = 0; for (const [, y, o, q] of side) if (q > 0) v += q * Math.max(0, y - (1 - f) * o); return v }      // [item, how much of it later blocks use up, how much it brings, seconds apiece]
    let best = null; for (const [a, rq] of kind === 'mxp' ? this.T.acts.filter(a => a.m === to && a.kind !== 'combat' && a.kind !== 'course').map(a => [a, a.reqs]) : (this.src_.xp.get(to) || NONE_).filter(z => !z[3]).map(z => [z[0], z[2]])) {""")
r("""if (!any || !(f * t > 60) || !(f > 0.02) || f * (t - t0) > 0.5 * f * dear) continue
      const v = f * (dear - (t - t0));""","""if (!any || !(f * t > 60) || !(f > 0.02)) continue; const gone = lost(f); if (f * (t - t0) + gone > 0.5 * f * dear) continue
      const v = f * (dear - (t - t0)) - gone;""")
# A block that has to leave so many tablets for later ones (b) asked for new ones until that many lay there again: 126'000 in twenty rounds. In a plan that is made over it takes what is there, and the later ones ask for what they lack
r("""        if (this.farm !== null && this.leaf[what]) { const y = this.weeded(pl, k, st, what); if (y >= 0) return y }
        if (this.fresh_ && g[k] &&""","""        if (this.farm !== null && this.leaf[what]) { const y = this.weeded(pl, k, st, what); if (y >= 0) return y }
        if (this.close && g[k] && g[k].b && g[k].b.some(z => z[0] === what) && !this.goal.items.some(z => z[0] === what)) { const { b, ...y } = g[k], l = b.filter(z => z[0] !== what); g[k] = l.length ? { ...y, b: l } : y; return k }
        if (this.fresh_ && g[k] &&""")
open(p,'w').write(s)
