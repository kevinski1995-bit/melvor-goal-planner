#!/usr/bin/env python3
"""p87t (Denkfehler 91): a fight for loot, GP or marks may be fought in any style, but every move that fetches gear looked at a new weapon only in the style the fight had: a Rune 2H Sword (Slash) was never seen for a dungeon that was fought with Stab, and a block kept its style although a better weapon for another one had come. search.js: `posture` (move: the best style for such fights), `armour`, `arm` and `quest` with weapons in every style of the kind of attack (the later fights change with the piece), `zeal` and `armour` count what the fight is there for (loot), not its experience"""
import sys
d = sys.argv[1]; p = d + '/search.js'; s = open(p).read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:160]); s = s.replace(a, b)
# 1. the new move, behind zeal
a = "  /* The long fights with other prayers, potions or tablets, most promising first:"
rep(a, """  /* is block x a fight that is not there for experience: for what drops, for GP, for marks? Its style is free then */
  forloot(x) { if (x.k !== 'do' || x.a === 'AGI' || !/^(combat|dungeon|tasks):/.test(x.a)) return false; const u = this.aim(x.u)[0]; return (u === 'have' || u === 'gp' || u === 'marks') && !this.act(x.a).event }
  /* the same fight in the other styles */
  guises(a) { const M = this.guises_ ||= new Map(); let l = M.get(a); if (!l) { const h = a.slice(0, a.lastIndexOf(':') + 1); M.set(a, l = Object.keys(this.T.styles).map(s => h + s).filter(y => y !== a && this.T.tiers[y] && this.act(y))) } return l }
  restance(x, a) { const { h: _, pin: __, ...y } = x; return { ...y, a } }
  /* [[action, variant, seconds saved], ..]: the other styles and kinds of attack for the fight of block k, with the gear of that moment */
  postures(p, k) {
    const T = this.T, x = p.genes[k], t = p.snap[k + 1][0] - p.snap[k][0], o = []; if (!(t > Math.max(60, 1e-3 * p.T)) || !this.forloot(x)) return o
    const a = this.act(x.a), st = p.snap[k][1], c = x.c || 0, kind = T.styles[a.style].at, f = (b, n) => { const r = this.bouted(st, b, undefined, undefined, undefined, null, n); return r ? this.worth(b, r, x.u) / (1 + (r.need || 0) * this.cf) : 0 }, v0 = f(a, c); if (!(v0 > 0)) return o
    for (const y of this.guises(x.a)) { const b = this.act(y), at = T.styles[b.style].at, l = at === kind ? [c] : this.pairs(st, at).map(v => this.vary(this.vars[v], { lam: this.vars[c].lam })); let m = null; for (const n of l) { const v = f(b, n); if (v > v0 && !(m && v <= m[1])) m = [n, v] } if (m) o.push([y, m[0], t * (1 - v0 / m[1])]) } return o
  }
  /* A fight for what drops there, for GP or for marks keeps the style it was made with, although a better weapon for another one has come since: every long one is held against its other styles, the most promising first, each made to fit */
  posture(p, secs = 3, stat = null) {
    const end = Date.now() + 1000 * secs, { slims, due } = this, old = this.posture_ ||= new Set(); this.slims = false
    try {
      for (let more = true; more && Date.now() < end;) {
        more = false; const l = [], e = Math.round(100 * Math.log(p.T)); for (let k = 0; k < p.genes.length; k++) for (const [y, c, g] of this.postures(p, k)) if (g > 30) l.push({ k, y, c, g, n: `${e}|${p.genes[k].a}|${p.genes[k].c || 0}|${Math.round(p.snap[k][0] / 600)}|${y}|${c}` })
        l.sort((x, y) => y.g - x.g); for (const z of l) {
          if (Date.now() > end) { this.vied = false; break } if (old.has(z.n)) continue; old.add(z.n); const q = this.clone(p); q.genes[z.k] = { ...this.restance(p.genes[z.k], z.y), c: z.c }; this.due = Math.min(due || Infinity, end + 500, Date.now() + 1000); if (stat) stat.tried = (stat.tried || 0) + 1
          const ok = this.repair(q, p.T + 0.5 * z.g, z.k, 60); this.due = due; const r = ok && q.T > p.T ? this.excess(q, 0.2) : q; if (stat && stat.log) stat.log(z, p, ok ? r : null, q); if (ok && this.score(r) < this.score(p) - 1e-6) { if (stat) stat.ok = (stat.ok || 0) + 1; p = r; more = true; break }
        }
      }
    } finally { this.slims = slims; this.due = due } return p
  }
""" + a)
# 2. zeal: what the fight is there for
rep("const a = this.act(x.a), st = p.snap[k][1], f = c => this.bouted(st, a, undefined, undefined, undefined, null, c), r0 = f(x.c || 0), q0 = r0 ? this.xpr(a, r0, s) : 0; if (!(q0 > 0)) return",
    "const a = this.act(x.a), st = p.snap[k][1], f = c => this.bouted(st, a, undefined, undefined, undefined, null, c), w = this.forloot(x), of = r => w ? this.worth(a, r, x.u) : this.xpr(a, r, s), r0 = f(x.c || 0), q0 = r0 ? of(r0) : 0; if (!(q0 > 0)) return")
rep("const r = f(c), q = r ? this.xpr(a, r, s) : 0; if (!(q > q0)) continue; const u = t * q0 / q, g = t - u - 0.05", "const r = f(c), q = r ? of(r) : 0; if (!(q > q0)) continue; const u = t * q0 / q, g = t - u - 0.05")
# 3. armour
rep("const rate = r => w[0] === 'xp' ? this.xpr(a, r, w[1]) : r.aps, cost = r => (1 + (r.need || 0) * cf) / rate(r), c0 = cost(r);",
    "const any = this.forloot(x), kind = T.styles[a.style].at, same = any ? this.guises(x.a).filter(y => T.styles[this.act(y).style].at === kind) : NONE, rate = (r, b) => w[0] === 'xp' ? this.xpr(b, r, w[1]) : any ? this.worth(b, r, x.u) : r.aps, cost = (r, b = a) => (1 + (r.need || 0) * cf) / rate(r, b), c0 = cost(r);")
rep("const sy = x.a.slice(x.a.lastIndexOf(':')), M =", "const sy = any ? kind : x.a.slice(x.a.lastIndexOf(':')), M =")
rep("r2 = this.bouted(st, a, l2, e2, e2.join(), HERE, x.c || 0); M[0].add(id); if (!r2) continue; const s = T0 * (1 - cost(r2) / c0); if (s > 30) {",
    "k2 = e2.join(), r2 = this.bouted(st, a, l2, e2, k2, HERE, x.c || 0); let c2 = r2 ? cost(r2) : Infinity, turn = null; M[0].add(id); if (any && e.slot === 'Weapon') for (const y of same) { const b = this.act(y), r3 = this.bouted(st, b, l2, e2, k2, HERE, x.c || 0), c3 = r3 ? cost(r3, b) : Infinity; if (c3 < 0.999 * c2) { c2 = c3; turn = y } } if (!(c2 < Infinity)) continue; const s = T0 * (1 - c2 / c0); if (s > 30) {")
rep("o.l.push([k, s, lack]); sum.set(n, o) }", "o.l.push([k, s, lack, turn]); sum.set(n, o) }")
rep("best = [rest - c, i, k, rest, c, lack]; rest -= s;", "best = [rest - c, i, k, rest, c, lack, o.l]; rest -= s;")
rep("for (const [v, i, k, s, c, lack] of L) {      // (the pieces that promise about as much", "for (const [v, i, k, s, c, lack, on] of L) { const turns = new Map(on.filter(z => z[3] && z[0] >= k).map(z => [z[0], z[3]]));      // (the pieces that promise about as much")
rep("const q = this.clone(p); q.genes = [...g.slice(0, k), ...w, ...(y ? [y] : []), ...g.slice(k)]; this.due = Math.min(due || Infinity, end + 1000, Date.now() + 4000);", "const q = this.clone(p); q.genes = [...g.slice(0, k), ...w, ...(y ? [y] : []), ...g.slice(k).map((z, n) => turns.has(k + n) ? this.restance(z, turns.get(k + n)) : z)]; this.due = Math.min(due || Infinity, end + 1000, Date.now() + 4000);")
# 4. arm
rep("const T = this.T, R = this.rng, g = p.genes, x = g[j], a = this.act(x.a), s = p.snap[j][1], lv = this.levels(s), at = T.styles[a.style].at, dur = i =>", "const T = this.T, R = this.rng, g = p.genes, x = g[j], a0 = this.act(x.a), s = p.snap[j][1], lv = this.levels(s), at = T.styles[a0.style].at, free = this.forloot(x) && R.next() < 0.4 ? this.guises(x.a).filter(y => T.styles[this.act(y).style].at === at) : NONE, ka = free.length ? this.pick_(free) : x.a, a = this.act(ka), dur = i =>")
rep("let v = val(eq); const by = new Map(), spent = new Map(), same = R.next() < 0.7,", "let v = val(eq); if (ka !== x.a) v = Math.max(v, this.yields(s, a0, lv, eq, x)); const by = new Map(), spent = new Map(), same = R.next() < 0.7,")
rep("let y = x; if (x.u[0] === 'xp' && R.next() < 0.7) { const b = this.choose(s2, this.src(s2, 'xp', x.u[1]),", "let y = ka === x.a ? x : this.restance(x, ka); if (x.u[0] === 'xp' && R.next() < 0.7) { const b = this.choose(s2, this.src(s2, 'xp', x.u[1]),")
s = s.replace("  /* the same fight in the other styles */\n", "  pick_(l) { return l[Math.floor(this.rng.next() * l.length)] }\n  /* the same fight in the other styles */\n", 1)
# 5. quest: lacking, quested
rep("const val = (l, lv_ = lv) => { const r = this.bouted(st, a, lv_, l, l.join(), free, x.c || 0); return !r ? 0 : this.worth(a, r, x.u) / (1 + Math.min(1, r.need ? r.need * this.cf : 0)) }; let v = val(eq);",
    "const val = (l, lv_ = lv, b = a) => { const r = this.bouted(st, b, lv_, l, l.join(), free, x.c || 0); return !r ? 0 : this.worth(b, r, x.u) / (1 + Math.min(1, r.need ? r.need * this.cf : 0)) }, others = this.forloot(x) ? this.guises(x.a).filter(y => T.styles[this.act(y).style].at === at) : NONE; let v = val(eq);")
rep("const z = val([...eq, n].sort((x, y) => x - y), up || lv); let w = v; if (up) {", "const e2 = [...eq, n].sort((x, y) => x - y); let z = val(e2, up || lv), turn = null; if (e.slot === 'Weapon') for (const y of others) { const o = val(e2, up || lv, this.act(y)); if (o > 1.001 * z) { z = o; turn = y } } let w = v; if (up) {")
rep("if (z > w * 1.001) add('i' + e.i, { i: e.i }, k, D * (1 - w / z)); else if (no && !up) no.add(n) } return", "if (z > w * 1.001) add('i' + e.i, { i: e.i }, k, D * (1 - w / z), turn); else if (no && !up) no.add(n) } return")
rep("const add = (id, z, k, v) => { let o = by.get(id); if (!o) by.set(id, o = { ...z, id, at: [], all: 0 }); o.at.push([k, v]); o.all += v };", "const add = (id, z, k, v, turn) => { let o = by.get(id); if (!o) by.set(id, o = { ...z, id, at: [], all: 0 }); o.at.push([k, v, turn && [g[k], turn]]); o.all += v };")
rep("const q = this.clone(p); const left = new Map(); q.genes.splice(k, 0, ...this.errands(o.best[2])", "const q = this.clone(p); for (const z of o.at) if (z[2]) { const n = p.genes.indexOf(z[2][0]); if (n >= k) q.genes[n] = this.restance(z[2][0], z[2][1]) } const left = new Map(); q.genes.splice(k, 0, ...this.errands(o.best[2])")
# 6. the move among the others
rep("zeal: [1.5, (p, s) => this.zeal(p, s)],", "zeal: [1.5, (p, s) => this.zeal(p, s)], posture: [1.5, (p, s) => this.posture(p, s)],")
rep("[['zeal', 0.02], ['ration', 0.02],", "[['zeal', 0.02], ['posture', 0.02], ['ration', 0.02],")
rep("{ zeal: [6, (p, s) => this.zeal(p, s)],", "{ zeal: [6, (p, s) => this.zeal(p, s)], posture: [6, (p, s) => this.posture(p, s)],")
open(p, 'w').write(s)
