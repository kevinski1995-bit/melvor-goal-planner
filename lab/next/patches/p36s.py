# p36s: a skill of the goal that is still missing at the end of the plan: what lies there then is used up first
import sys
d = sys.argv[1]; s = open(f'{d}/planner.js').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
rep("if (st.xp[s] < x) return ins(this.trainer(st, s, st.xp[s] > x - 0.01 ? x + 0.01 : x, pl)); let hit = false;", "if (st.xp[s] < x) return ins(this.trainer(st, s, st.xp[s] > x - 0.01 ? x + 0.01 : x, pl, true)); let hit = false;")
rep("  trainer(st, s, x, pl = null) {      // pl: the changed plan that lacks it\n", """  /* Skill s needs dx more experience at the end of a plan: the best way to get some of it out of what lies there anyway (logs that are left over from Woodcutting), if that is clearly quicker than what the prices know: { z: source, f: experience, use: [[item, pieces]..] } */
  fromstock(st, s, dx) {
    const l = this.ready(st, this.src(st, 'xp', s)); let base = Infinity, b = null; for (const z of l) { const t = z[1] + this.ulock(st, z[2]) / dx; if (t < base) base = t } if (!(base * dx > 300)) return null
    for (const z of l) {
      const a = z[0]; if (a.kind === 'combat' || a.kind === 'course' || !(a.inp && a.inp.length) || !z[2].every(q => this.has(st, q))) continue; const r = this.rec(st, a, z[3] || 0, NOGEAR), v = this.xpr(a, r, s); if (!(v > 0)) continue
      let t = dx / v, paid = 0; const use = []; for (const n of r.neg) { if (n === r.fd) continue; const i = r.it[n], q = -r.iq[n]; let S = st.items[i] - this.keep[i]; for (const [j, y] of this.goal.items) if (j === i) S -= y; if (S > 0.03 * q * dx / v) { t = Math.min(t, 0.97 * S / q); use.push([i, q]) } else paid += q * this.each_(i) }
      const f = v * t, gain = f * (base - (1 + paid) / v); if (use.length && f > 0.02 * dx && gain > 60 && (1 + paid) / v < 0.85 * base && (!b || gain > b.gain)) b = { z, f, gain, use: use.map(([i, q]) => [i, q * t]) }
    } return b
  }
  trainer(st, s, x, pl = null, rest = false) {      // pl: the changed plan that lacks it. rest: at the end of the plan, nobody needs what lies there
""")
rep("this.quote(s2); this.tariffs_ = T0; this.longrun = w } const c = [];", """this.quote(s2); this.tariffs_ = T0; this.longrun = w }
      if (rest) { for (let n = 0; n < 4 && y - x0 > 500; n++) { s2.xp[s] = x0; s2.cm = undefined; s2.ok = 0; this.sync(s2); const b = this.fromstock(s2, s, y - x0); if (!b) break; for (const [i, q] of b.use) s2.items[i] = Math.max(0, s2.items[i] - q); x0 = b.f > 0.97 * (y - x0) ? y : x0 + b.f; const p = out[out.length - 1]; if (p && p.a === b.z[0].key && p.c === (b.z[3] || 0)) out[out.length - 1] = { ...p, u: ['xp', s, x0] }; else out.push(this.do(b.z, ['xp', s, x0])) } if (x0 >= y) continue; s2.xp[s] = x0 }
      const c = [];""")
open(f'{d}/planner.js', 'w').write(s); print('ok')
