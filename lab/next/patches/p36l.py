# p36l (after p36i): how much of an item a long block needs: not the rate of its first moment times the whole way, but what it uses up when it is played with plenty of everything. Masteries that come on the way save a good part (Mithril Platebody to Smithing 99: 107'000 bars, not 251'000)
import sys
d = sys.argv[1]; s = open(f'{d}/planner.js').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
rep("        if (g[k] && g[k].k === 'do' && g[k].a !== 'AGI' && g[k].u[0] === 'xp' && amt > 0) amt *= this.selfpaid(st, g[k], what)\n", "        if (g[k] && g[k].k === 'do' && g[k].a !== 'AGI' && amt * this.unit(what) > 1200) amt = this.really(st, pl.snap[k][0], g[k], what, amt)\n")
i = s.index("  /* block x trains a skill and lacks item i, which the same skill makes"); j = s.index("  trainer(st, s, x, pl = null) {")
s = s[:i] + """  /* block x lacks amt of item i (the rate of that moment for the rest of the way): what it really uses up when it is played with plenty of everything. And where the same skill makes the item (bars for Smithing), making it brings a part of the experience */
  really(st, t, x, i, amt) {
    const a = this.act(x.a), u = x.u; if (a.kind === 'combat' || a.kind === 'course' || x.f >= 0 || !/^(xp|mxp|have|pool)$/.test(u[0]) || u[0] === 'have' && u[1] === i || this.mine_?.(i)) return amt; const R = this.rec(st, a, x.c || 0, NOGEAR), J = new Set([...R.neg.map(n => R.it[n]), ...this.supplies(a, x.c || 0)]); if (!J.has(i)) return amt
    const s = this.copy(st), BIGQ = 1e11; for (const j of J) { s.items[j] += BIGQ; s.free = s.free; } s.gp += BIGQ; const pre = this.pre_; this.pre_ = null; try { this.play(s, t, { ...x }, 0, Infinity, null) } catch (e) { if (!(e instanceof Short)) throw e; return amt } finally { this.pre_ = pre }
    const used = BIGQ + st.items[i] - s.items[i]; let need = 1.01 * (used - Math.max(0, st.items[i])); if (!(used > 0)) return amt
    if (u[0] === 'xp') { let b = null; for (const z of this.src_.item.get(i) || []) if ((!b || z[1] < b[1]) && z[2].every(q => this.has(st, q))) b = z; if (b && b[0].skill === u[1] && b[0].kind !== 'combat') { const r = this.rec(st, b[0], 0, NOGEAR), q = this.item(r, i), f = this.xpr(b[0], r, u[1]), e = (s.xp[u[1]] - st.xp[u[1]]) / used; if (q > 0 && f > 0 && e > 0) need *= e / (e + f / q) } }
    return Math.min(amt, Math.max(0.05 * amt, need))
  }
""" + s[j:]
s = s.replace(" || this.mine_?.(i)) return amt; const R", ") return amt; const R").replace("s.items[j] += BIGQ; s.free = s.free; }", "s.items[j] += BIGQ }")
open(f'{d}/planner.js', 'w').write(s); print('ok')
