import sys
J=sys.argv[1]
if not J.endswith('/'): J+='/'
p=J+'planner.js'; s=open(p).read()
i=s.index("  /* Behind plan R after its block j, but ahead in Summoning"); j=s.index("  /* what is used from block k on */\n  later(genes, k)")
new='''  /* Behind plan R after its block j, but ahead in something that later steps of R are there for: experience in any skill (also in tablets that give it when they are used), a mastery, a thing, GP. The time that those steps take, as far as it is done by then.
     (Only Summoning counted once: a fight for Prayer in the style of Attack, 5 h longer, was given up at once although it made 30 h of training for Attack needless) */
  aheadBy(R, j, st) {
    const N = R.genes.length, end = R.snap[N], s = R.snap[j + 1][1], S = this.SUM; let c = R.headway_; if (!c || c.end !== end) {
      c = R.headway_ = { end, m: new Map() }; for (let n = N - 1; n >= 0; n--) { const x = R.genes[n], u = x.k === 'do' ? x.u : null; if (!u || !/^(xp|mxp|have|gp)$/.test(u[0])) continue; const a = R.snap[n][1], b = R.snap[n + 1][1], t = R.snap[n + 1][0] - R.snap[n][0]; if (!(t > 1)) continue
        const y = u[0] === 'xp' ? b.xp[u[1]] - a.xp[u[1]] : u[0] === 'mxp' ? b.mxp[u[1]] - a.mxp[u[1]] : u[0] === 'have' ? b.items[u[1]] - a.items[u[1]] : b.gp - a.gp; if (!(y > 0)) continue; const k = u[0] === 'gp' ? 'gp' : u[0] + u[1]; let l = c.m.get(k); if (!l) c.m.set(k, l = { u, l: [] })
        const z = l.l[l.l.length - 1]; l.l.push([n, y + (z ? z[1] : 0), t + (z ? z[2] : 0)]) } }      // (from the end on: after step n so much of it is still to come, in so much time)
    let sum = 0; for (const { u, l } of c.m.values()) {
      let d = u[0] === 'xp' ? st.xp[u[1]] - s.xp[u[1]] : u[0] === 'mxp' ? st.mxp[u[1]] - s.mxp[u[1]] : u[0] === 'have' ? st.items[u[1]] - s.items[u[1]] : st.gp - s.gp; if (u[0] === 'xp' && u[1] === S) for (const [i, x] of this.tabsXp ||= this.T.acts.filter(a => a.skill === S && a.out.length).map(a => [a.out[0][0], 3 * SUMXP(a.level)])) d += x * (st.items[i] - s.items[i]); if (!(d > 0) || l[0][0] <= j) continue
      let m = 0, b = l.length - 1; while (m < b) { const h = m + b + 1 >> 1; if (l[h][0] > j) m = h; else b = h - 1 } sum += Math.min(1, d / l[m][1]) * l[m][2]
    } return sum
  }
'''
s=s[:i]+new+s[j:]
assert s.count("pl.purses_ = pl.wants_ = undefined;")==1
s=s.replace("pl.purses_ = pl.wants_ = undefined;","pl.purses_ = pl.wants_ = pl.headway_ = undefined;")
open(p,'w').write(s); print('ok')
