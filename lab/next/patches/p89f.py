#!/usr/bin/env python3
"""p89f.py <js folder>: Denkfehler 127: a long fight that trains Prayer was never held against other monsters. The rough list of monsters worth a look (rival, campaign) is made without prayers, and without prayers no monster gives any Prayer
experience: the list was empty. And zeal, which tries other prayers, judged such a fight by the experience of its style (Attack), which nobody needed any more. Attack 99 + Prayer 99: 108 h against Giant Crab at the end, 20 h less against
Holy Archer. Now: the list is made with the prayers of the step and holds the monsters of all melee styles, zeal looks at what the step is for and tries the prayers that cost the most points (the experience goes with them: hymns)"""
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
# rival
sub("const style = x.a.slice(x.a.lastIndexOf(':') + 1), nk = `${style}|${sk}|${this.cs.map((q, n) => q === this.SLAY ? Math.floor(lv[n] / 10) : q === this.HP || q === this.PRAY || q === 18 ? 0 : Math.round(lv[n] / 6)).join()}`; let top = near.get(nk)\n          if (!top) { top = []; for (const y of this.foes(style)) { const b = this.act(y); if (b.event) continue; const r = f(b, 0, HERE), m",
    "const style = x.a.slice(x.a.lastIndexOf(':') + 1), chant = sk === this.PRAY ? c : 0, nk = `${style}|${sk}|${this.cs.map((q, n) => q === this.SLAY ? Math.floor(lv[n] / 10) : q === this.HP || q === this.PRAY || q === 18 ? 0 : Math.round(lv[n] / 6)).join()}${chant ? '|' + chant : ''}`; let top = near.get(nk)      // (chant: without prayers no monster gives Prayer experience)\n          if (!top) { top = []; for (const y of chant ? this.kindred(style) : this.foes(style)) { const b = this.act(y); if (b.event) continue; const r = f(b, chant, HERE), m")
sub("if (++seen > 12) break; let best = null\n            for (const n of c ? [c, 0] : [0])","if (++seen > (chant ? 24 : 12)) break; let best = null\n            for (const n of chant ? [c] : c ? [c, 0] : [0])")
# campaign
sub("lv = o.lv, nk = `${style}|${o.sk}|${this.cs.map((q, n) => q === this.SLAY ? Math.floor(lv[n] / 10) : q === this.HP || q === this.PRAY || q === 18 ? 0 : Math.round(lv[n] / 6)).join()}`; let top = near.get(nk)\n        if (!top) { top = []; const ek = o.eq.join(); for (const y of this.foes(style)) { const b = this.act(y); if (b.event) continue; const r = this.bouted(o.st, b, lv, o.eq, ek, HERE, 0, 2)",
    "lv = o.lv, chant = o.sk === this.PRAY ? o.own[1] : 0, nk = `${style}|${o.sk}|${this.cs.map((q, n) => q === this.SLAY ? Math.floor(lv[n] / 10) : q === this.HP || q === this.PRAY || q === 18 ? 0 : Math.round(lv[n] / 6)).join()}${chant ? '|' + chant : ''}`; let top = near.get(nk)\n        if (!top) { top = []; const ek = o.eq.join(); for (const y of chant ? this.kindred(style) : this.foes(style)) { const b = this.act(y); if (b.event) continue; const r = this.bouted(o.st, b, lv, o.eq, ek, HERE, chant, 2)")
sub("if (y !== o.x.a) seen++; for (const c of o.x.c ? [o.x.c, 0] : [0])","if (y !== o.x.a) seen++; for (const c of chant ? [chant] : o.x.c ? [o.x.c, 0] : [0])")
# the monsters of every style of the same kind
sub("  foes(style) { if (!this.foes_)","  /* the same for all melee styles when it is one of them (Prayer is trained with any) */\n  kindred(style) { const M = Object.values(this.stances()); return M.includes(style) ? M.flatMap(z => this.foes(z)) : this.foes(style) }\n  foes(style) { if (!this.foes_)")
# zeal
sub("const s = x.k === 'do' && x.a !== 'AGI' ? this.styleof(x) : -1, t = s < 0 ? 0 : p.snap[k + 1][0] - p.snap[k][0]; if (!(t > 0.01 * p.T)) return",
    "const own = x.k === 'do' && x.a !== 'AGI' ? this.styleof(x) : -1, t = own < 0 ? 0 : p.snap[k + 1][0] - p.snap[k][0]; if (!(t > 0.01 * p.T)) return; const w0 = this.aim(x.u), s = w0[0] === 'xp' && w0[1] === this.PRAY ? this.PRAY : own")
sub("for (let c = 0; c < this.vars.length; c++) if (c !== (x.c || 0)) { const r = f(c), q = r ? of(r) : 0; if (!(q > q0)) continue; const u = t * q0 / q, g = t - u - 0.05 *",
    "if (s === this.PRAY) this.hymns(st, a, x.c || 0); for (let c = 0; c < this.vars.length; c++) if (c !== (x.c || 0)) { const r = f(c), q = r ? of(r) : 0; if (!(q > q0)) continue; const u = t * q0 / q, g = t - u - 0.05 *")
sub("  /* The long fights with other prayers, potions or tablets, most promising first:",
    """  /* Prayers for a step that trains Prayer, as variants of its own one (c): the experience goes with the points that an attack costs, and with the damage. The best three pairs at this level */
  hymns(st, a, c) {
    const at = this.T.styles[a.style].at, L = this.level(st.xp[this.PRAY]), id = at + L; let z = (this.hymns_ ||= new Map()).get(id)
    if (!z) { const l = [], P = this.T.prayers.map((p, n) => { let hit = 0, acc = 0; for (const [m, x] of p.mods) if (m === at + 'MaxHit') hit += x; else if (m === at + 'AccuracyRating') acc += x; else if (m === 'minHitBasedOnMaxHit') hit += 0.6 * x; return [n, p.level > L ? 0 : p.pl || 0, hit, acc] }).filter(z => z[1] > 0)
      P.forEach((a, i) => { for (const b of P.slice(i + 1)) l.push([(a[1] + b[1]) * (1 + (a[2] + b[2]) / 100) * (1 + (a[3] + b[3]) / 250), a[0], b[0]]) }); this.hymns_.set(id, z = l.sort((a, b) => b[0] - a[0]).slice(0, 3).map(z => [z[1], z[2]])) }
    return z.map(pr => this.vary(this.vars[c], { pr }))
  }
  /* The long fights with other prayers, potions or tablets, most promising first:""")
open(p,'w').write(s)
# caches of the new kind go with the others
p=sys.argv[1]+'/core.js'; s=open(p).read(); sub("this.near_ = this.worns_ =","this.near_ = this.hymns_ = this.worns_ ="); open(p,'w').write(s); print('p89f ok')
