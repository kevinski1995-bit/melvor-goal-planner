import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
def rep(a,b,n=1):
    global s; c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)
# the price of a GP at the place of the plan where something is missing, for all that repair decides there
rep("const asker = pl.genes[e.k], pack = e.k && pl.genes[e.k - 1]; k = this.fix(pl, e); if (k === null && !fresh && last !== s) { last = s; was ||= this.priced(); this.estimate(s); k = this.fix(pl, e) }",
    "const asker = pl.genes[e.k], pack = e.k && pl.genes[e.k - 1]; this.cg_ = this.told_(pl) ? this.gpnow(pl) : undefined; try { k = this.fix(pl, e); if (k === null && !fresh && last !== s) { last = s; was ||= this.priced(); this.estimate(s); k = this.fix(pl, e) } } finally { this.cg_ = undefined }")
rep("Math.max(this.berth || 0, (p[Math.min(p.length - 1, b + 1)] - p[b]) * this.cg)", "Math.max(this.berth || 0, (p[Math.min(p.length - 1, b + 1)] - p[b]) * (this.cg_ ?? this.cg))")
rep("case 'gp': return amt * this.cg; case 'marks': return amt * this.cm[what];", "case 'gp': return amt * (this.cg_ ?? this.cg); case 'marks': return amt * this.cm[what];")
rep("case 'glove': return this.glovePrice(st, what) * this.cg; default: return 0 }", "case 'glove': return this.glovePrice(st, what) * (this.cg_ ?? this.cg); default: return 0 }")
rep("return b.gp * this.cg + b.cost.reduce((s, [i, q]) => s + this.unit(i) * q,", "return b.gp * (this.cg_ ?? this.cg) + b.cost.reduce((s, [i, q]) => s + this.unit(i) * q,")
rep("if (this.same_ > 6 && amt > 0) { const w = kind === 'gp' ? this.cg : kind", "if (this.same_ > 6 && amt > 0) { const w = kind === 'gp' ? this.cg_ ?? this.cg : kind")
rep("if (x.k === 'do' && x.u[0] === 'sec' && amt * this.cg > 2 * x.u[2]) {", "const cg = this.cg_ ?? this.cg; if (x.k === 'do' && x.u[0] === 'sec' && amt * cg > 2 * x.u[2]) {")
rep("if (x.k !== 'do' && x.k !== 'slots' && amt * this.cg > 300 && !((", "if (x.k !== 'do' && x.k !== 'slots' && amt * cg > 300 && !((")
# fairly: the price from outside stays what it was
rep("this.cg_ = g; try { t = Math.min(t, this.now(st, i, n, B, free)) } finally { this.cg_ = undefined }", "const o = this.cg_; this.cg_ = g; try { t = Math.min(t, this.now(st, i, n, B, free)) } finally { this.cg_ = o }")
# justly: fights, too, and ways to money
rep("""    const B = this.close && pl && pl.from; if (!B || !(B.snap.length > B.genes.length) || !(y > 0)) return l; const o = [], w = []; for (const z of l) { const a = z[0]; if (a.kind === 'combat' || a.kind === 'course') { o.push(z); continue } const c = z[3] || 0, r = this.rec(st, a, c, this.gearFor(st, a, c, u)), v = r ? per(a, r) : 0; if (v > 0) w.push([y / v, z, r]); else o.push(z) }
""","""    if (!this.told_(pl) || !(y > 0)) return l; const o = [], w = [], F = l.filter(z => z[0].kind === 'combat'), few = F.length > 40 ? new Set(F.sort((a, b) => a[1] - b[1]).slice(0, 40)) : null      // (fights: only the best by the usual prices)
    for (const z of l) { const a = z[0], c = z[3] || 0, f = a.kind === 'combat'; if (a.kind === 'course' || f && few && !few.has(z)) { o.push(z); continue } const r = f ? this.fight(st, a, this.levels(st), this.worn(st), undefined, this.finite, c) : this.rec(st, a, c, this.gearFor(st, a, c, u)), v = r && typeof r !== 'string' ? per(a, r) : 0; if (v > 0) w.push([y / v, z, r]); else o.push(z) }
""")
rep("let c = t; if (c < 3 * best) { if (r.gp < 0) c -= r.gp * t * g;", "let c = t; if (c < 3 * best) { if (r.gp < 0 && u[0] !== 'gp') c -= r.gp * t * g;")
rep("  /* Ways to get y of something by training (l: sources,", """  /* is pl a changed plan in repair whose plan of origin is known? */
  told_(pl) { const B = this.close && pl && pl.from; return !!B && B.snap.length > B.genes.length }
  /* Ways to get y of something (l: sources,""")
rep("        let l = this.src(st, 'gp'); const m = l.filter(", "        let l = this.justly(pl, st, this.src(st, 'gp'), amt - this.funds(st), (a, r) => this.value(r), ['gp', 0, 1]); const m = l.filter(")
rep("if (l.length > 1 && this.close && pl.from) l = this.unfought(pl.from, st, i, l); const a = l.length", "if (l.length > 1 && this.close && pl.from) l = this.justly(pl, st, this.unfought(pl.from, st, i, l), amt, (a, r) => this.item(r, i), ['have', i, 1]); const a = l.length")
open(f,'w').write(s)
