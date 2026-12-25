#!/usr/bin/env python3
# p36w: vends 3: a long block that has gloves for a part of its time only gets more of them (before: only blocks without any gloves)
import sys, os
D = sys.argv[1]; f = os.path.join(D, 'search.js'); t = open(f).read()
def rep(a, b, n=1):
    global t
    assert t.count(a) == n, (t.count(a), a[:120]); t = t.replace(a, b)
rep("const s = S[j][1], a = this.tier(s, x.a), cs = a.combos, d = len(j); if (!cs || a.kind === 'combat') continue; const plain = c => c.name.split('+').filter(w => !/_Gloves$/.test(w)).join('+'), old = cs[x.c || 0]; if (!old || old.use && old.use.length) continue",
    "const s = S[j][1], a = this.tier(s, x.a), cs = a.combos; if (!cs || a.kind === 'combat') continue; const plain = c => c.name.split('+').filter(w => !/_Gloves$/.test(w)).join('+'), now = cs[x.c || 0], worn = !!(now && now.use && now.use.length), old = worn ? cs.find(c => !(c.use && c.use.length) && plain(c) === plain(now)) : now, c0 = cs.indexOf(old); if (!old) continue      // (worn: it has gloves, but not for all of its time)")
rep("if (!c.use || !c.use.length || plain(c) !== plain(old) || !c.reqs.every(q => q[0] === 2 && c.use.includes(q[1]) || this.has(s, q))) return; const i = c.use[0]",
    "if (!c.use || !c.use.length || worn && c !== now || plain(c) !== plain(old) || !c.reqs.every(q => q[0] === 2 && c.use.includes(q[1]) || this.has(s, q))) return; const i = c.use[0]")
rep("r0 = this.rec(s, a, x.c || 0, gr), r1 = this.rec(s, a, n, gr), w = this.worth(a, r1, x.u) / this.worth(a, r0, x.u), q = -this.item(r1, i); if (!(w > 1.01) || !(q > 0)) return",
    "r0 = this.rec(s, a, c0, gr), r1 = this.rec(s, a, n, gr), w = this.worth(a, r1, x.u) / this.worth(a, r0, x.u), q = -this.item(r1, i); if (!(w > 1.01) || !(q > 0)) return; const d = len(j) - (worn ? Math.max(0, s.items[i] - S[j + 1][1].items[i]) / q : 0); if (!(d > Math.max(120, 3e-4 * p.T))) return")
rep("less = Math.max(0, S[j][1].items[y] - S[j + 1][1].items[y]) * share * (1 - 1 / w)", "less = Math.max(0, S[j][1].items[y] - S[j + 1][1].items[y]) * share * d / len(j) * (1 - 1 / w)")
rep("on = { ...x, c: n }; h.splice(j, 1, ...(share > 0.98 ?", "on = { ...x, c: n }; h.splice(j, 1, ...(worn ? [...packs, x.u[0] === 'sec' ? this.bit(x, len(j) - (w - 1) * Math.min(d / w, b * t1)) : x] : share > 0.98 ?")
open(f, 'w').write(t); print('ok')
