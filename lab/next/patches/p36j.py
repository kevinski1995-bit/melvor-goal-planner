# p36j: training Smithing from 11 to 99 was planned with the prices of level 11: a Rune bar costs the whole way to level 85 then, so everything up to 99 was made of iron. The prices for each part of the way come from the levels at which it begins, where the skill makes what it uses up itself
import sys
d = sys.argv[1]; s = open(f'{d}/planner.js').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
rep("""    for (const y of [...lv].sort((a, b) => a - b)) {
      s2.xp[s] = x0; const c = [];""", """    const home = x - x0 > 1e5 && this.homemade(s) ? this.priced() : null; let last = home ? -1e9 : 0; try { for (const y of [...lv].sort((a, b) => a - b)) {
      s2.xp[s] = x0; if (home && x - x0 > 1e5 && x0 > 1.5 * last + 1000) { last = x0; s2.cm = undefined; s2.ok = 0; this.sync(s2); const w = this.longrun; this.longrun = Math.max(60, w || 0); const T0 = this.tariffs_; this.tariffs_ = this.tariffs2_ ||= []; this.quote(s2); this.tariffs_ = T0; this.longrun = w } const c = [];""")
rep("out.push(this.do(this.pickLong(c)[1], ['xp', s, y])); x0 = y\n    } return out", "out.push(this.do(this.pickLong(c)[1], ['xp', s, y])); x0 = y\n    } } finally { if (home) this.priced(home) } return out")
rep("  /* block x trains a skill and lacks item i,", """  /* a skill that makes a good part of what it uses up itself (bars) */
  homemade(s) { const M = this.home_ ||= new Map(); let v = M.get(s); if (v === undefined) { const own = new Set(), A = this.T.acts.filter(a => a.skill === s && a.kind !== 'combat'); for (const a of A) for (const [i] of a.out || []) own.add(i); let n = 0; for (const a of A) if ((a.inp || []).some(([i]) => own.has(i))) n++; M.set(s, v = n > 0.3 * A.length) } return v }
  /* block x trains a skill and lacks item i,""")
open(f'{d}/planner.js', 'w').write(s); print('ok')
