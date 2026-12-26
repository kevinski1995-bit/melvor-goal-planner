# p52g: a fight that is lost when it is worked out exactly but looks won in the rough estimate was chosen again and again (repair went round in circles: 5x Into the Mist, afflicted and stunned)
import sys
d=sys.argv[1]
def patch(f,rs):
    p=f'{d}/{f}'; s=open(p).read()
    for a,b,n in rs:
        assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
patch('core.js',[
 ("this.finiteOpen = ","this.finiteOpen = this.finiteTrue = ",1),
 ("${free ? 'F' : food}${rich ? 'm' : ''}","${free ? free.exact ? 'E' : 'F' : food}${rich ? 'm' : ''}",1),
 ("this.rough = !!free; try { r = this.fight_(","this.rough = !!free && !free.exact; try { r = this.fight_(",1),
 ("if (this.blur > 1 && free) lvA","if (this.blur > 1 && free && !free.exact) lvA",1),
 ("real = this.raw || free ? null : judge(a)","real = this.raw || free && !free.exact ? null : judge(a)",1),
])
patch('planner.js',[
 ("this.finiteOpen = Object.assign(i => this.ci[i] < 1e15, { open: true })","this.finiteOpen = Object.assign(i => this.ci[i] < 1e15, { open: true }); this.finiteTrue = Object.assign(i => this.ci[i] < 1e15, { exact: true })      // (exact: worked out as it will be played, not only an estimate)",1),
 # is it won with what is there, food and runes given
 ("  /* a fight of the plan that is lost now, but was won with the pieces `kit` before:","""  /* the fight a (variant vi) is lost at state st with the own gear, or with the levels lv and the pieces l besides: worked out as it is played, only food, runes and the like are taken as given. An estimate says that far more fights
     are won (who is stunned again and again while every blow takes maximum hitpoints), and what is chosen by it would be lost and chosen again */
  futile(st, a, vi = 0, lv = this.levels(st), l = NOGEAR) {
    if (a.kind !== 'combat' || a.event || a.tasks !== undefined) return false; const eq = this.worn(st), more = l.length ? [...eq, ...this.T.eq.map((e, n) => n).filter(n => l.includes(this.T.eq[n].i) && !eq.includes(n))].sort((x, y) => x - y) : eq
    return this.fight(st, a, lv, more, undefined, this.finiteTrue, vi) === 'no'
  }
  /* a fight of the plan that is lost now, but was won with the pieces `kit` before:""",1),
 ("s.cm = undefined; s.ok = 0; return typeof this.fight(s, a, lv, this.worn(s), undefined, this.finite, vi) !== 'string' }\n    if (!gone.length","s.cm = undefined; s.ok = 0; return typeof this.fight(s, a, lv, this.worn(s), undefined, this.finiteTrue, vi) !== 'string' }\n    if (!gone.length",1),
 ("won = l => typeof this.fight(st, a, l, eq, undefined, this.finite, vi) !== 'string', c = []; if (this.cs.length !== lv.length","won = l => typeof this.fight(st, a, l, eq, undefined, this.finiteTrue, vi) !== 'string', c = []; if (this.cs.length !== lv.length",1),
 # 'no': another way, but none that is lost as well
 ("const b = this.choose(s2, l, u[0] === 'xp' ? u[2] - s2.xp[u[1]] : u[2], x.a); if (cur && cur.kind === 'combat' && u[0] === 'have'",
  "const more_ = u[0] === 'xp' ? u[2] - s2.xp[u[1]] : u[2]; let b = this.choose(s2, l, more_, x.a); if (cur && cur.kind === 'combat') for (let n = 0, w = l; b && n < 12 && b[2].every(q => this.has(s2, q)) && this.futile(s2, b[0], b[3] || 0); n++) { const y = b; w = w.filter(v => v !== y && !(v[0] === y[0] && v[3] === y[3])); b = this.choose(s2, w, more_, x.a) } if (cur && cur.kind === 'combat' && u[0] === 'have'",1),
 # stronger: what is picked has to win
 ("const [est, train, all, a] = this.pick(l), get = this.sparing(st, a, train, all, piece, want), o = []",
  "let top = this.pick(l); if (piece < 0) for (let n = 0, w = l; top && n < 12; n++) { const lv = this.levels(st).slice(); for (const [s, x] of top[1]) { const n = this.cs.indexOf(s); if (n >= 0) lv[n] = Math.max(lv[n], this.level(x)) } if (!this.futile(st, top[3], 0, lv, top[2])) break; const y = top; w = w.filter(v => v !== y); top = w.length ? this.pick(w) : null } if (!top) return null; const [est, train, all, a] = top, get = this.sparing(st, a, train, all, piece, want), o = []",1),
 # sparing: with the exact fight
 (".filter(n => n >= 0)])], undefined, vi === undefined ? this.finite : this.finiteOpen, vi); return typeof r === 'string' ? null : r }",".filter(n => n >= 0)])], undefined, vi === undefined ? this.finiteTrue : this.finiteOpen, vi); return typeof r === 'string' ? null : r }",1),
 # chances: where estimate and play differ most, what the estimate finds is worked out exactly
 ("const f = this.fight(st_, a, lvA, eq, undefined, vi === undefined ? this.finite : this.finiteOpen, vi); if (typeof f === 'string') continue",
  "let f = this.fight(st_, a, lvA, eq, undefined, vi === undefined ? this.finite : this.finiteOpen, vi); if (typeof f === 'string') continue; if (grim) { f = this.fight(st_, a, lvA, eq, undefined, this.finiteTrue); if (typeof f === 'string') continue }",1),
 ("let hits = 0\n      for (let L = wide ? 70 : 1;","let hits = 0; const grim = vi === undefined && (a.dung === undefined ? T.mon[a.mon].afflict : T.dung[a.dung].mons.some(z => T.mon[z[0]].afflict))\n      for (let L = wide ? 70 : 1;",1),
])
