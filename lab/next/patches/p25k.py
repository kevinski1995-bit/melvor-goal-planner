# p25k.py <js dir with p25j>: tablets, potions, bones that run out in a block of a plan that was only changed a little: the block goes on without them (e: 1) when getting more costs more than that
import sys
D=sys.argv[1]
def edit(f,l):
    s=open(D+'/'+f).read()
    for a,b,n in l:
        assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(D+'/'+f,'w').write(s)
edit('planner.js',[
# skills
("if (out >= 0) { const l = this.left(st, a, r, u, sec, true); throw new Short(k, 'item', out, Math.max(1, l < 1e9 ? -this.item(r, out) * l * 1.01 : 20)) }",
 "if (out >= 0) { const l = this.left(st, a, r, u, sec, true), e = new Short(k, 'item', out, Math.max(1, l < 1e9 ? -this.item(r, out) * l * 1.01 : 20)); if (this.close && !course && ci && !gone && l < 1e9) { const w = this.worth(a, this.rec(st, a, this.what(st, a, ci, new Set([out]), u), gear), u); if (w > 0) e.spare = l * Math.max(0, this.worth(a, r, u) / w - 1) } throw e }",1),
# fights: an easy one goes on without
("r = this.fight(st, a, undefined, eq, undefined, null, ci); if (typeof r === 'string') try {","r = this.fight(st, a, undefined, eq, undefined, null, ci); if (g.e && typeof r === 'string') { const c = this.without(st, ci, r); if (c !== ci) { ci = c; continue } } if (typeof r === 'string') try {",1),
("  lack(st, a, why, k, u, sec, vi = 0) {\n","  /* the variant vi of a fight without what has run out (why: what `fight` says) */\n  without(st, vi, why) { const v = this.vars[vi]; if (why === 'bones') return this.vary(v, { pr: [] }); if (why === 'potion') return this.vary(v, { pot: -1 }); if (why !== 'extra') return vi; const i = v.items.find(i => !(st.items[i] > 1e-9)); return v.con >= 0 && this.T.ccons[v.con].i === i ? this.vary(v, { con: -1 }) : v.fam.some(f => this.T.cfam[f].i === i) ? this.vary(v, { fam: [] }) : vi }\n  lack(st, a, why, k, u, sec, vi = 0) {\n",1),
("    const dear = (t, o) => { if (t > 0.5 * rest && this.rng.next() < 0.8) {","    const spare = (i, q) => { const e = new Short(k, 'item', i, q); if (this.close && long < 1e17) { const c = this.without(st, vi, why), f = c === vi ? '' : this.fight(st, a, lv, this.worn(st), undefined, i => st.items[i] > 1e-9, c); if (typeof f !== 'string') { const w = this.worth(a, f, u); if (w > 0) e.spare = long * Math.max(0, this.worth(a, r, u) / w - 1) } } return e }\n    const dear = (t, o) => { if (this.close) return; if (t > 0.5 * rest && this.rng.next() < 0.8) {",1),
("const i = this.pickLong(b)[1]; throw new Short(k, 'item', i, Math.max(1, r.pp * rest / this.bonePt[i] * 1.02)) }","const i = this.pickLong(b)[1]; throw spare(i, Math.max(1, r.pp * rest / this.bonePt[i] * 1.02)) }",1),
("dear(this.now(st, i, Math.max(1, q * rest)), { pot: -1 }); throw new Short(k, 'item', i, Math.max(1, q * rest * 1.02)) }","dear(this.now(st, i, Math.max(1, q * rest)), { pot: -1 }); throw spare(i, Math.max(1, q * rest * 1.02)) }",1),
("own ? { con: -1 } : { fam: [] }); throw new Short(k, 'item', i, Math.max(1, -this.item(r, i) * rest * 1.02)) }","own ? { con: -1 } : { fam: [] }); throw spare(i, Math.max(1, -this.item(r, i) * rest * 1.02)) }",1),
# mend
("      case 'item': {\n        let i = what;","      case 'item': {\n        if (z.spare !== undefined && g[k].k === 'do' && !g[k].e && !(1.2 * this.now(st, what, amt) + 60 < z.spare)) { g[k] = { ...g[k], e: 1 }; return k }      // (it goes on without: less is lost than it takes to get more of it)\n        let i = what;",1),
("this.stuck_ = new Map(); const berth = this.berth; this.berth = this.berths(pl);","this.stuck_ = new Map(); const berth = this.berth, close = this.close; this.berth = this.berths(pl); this.close = !!pl.from && !fresh;",1),
("this.ban = ban; this.berth = berth;","this.ban = ban; this.berth = berth; this.close = close;",1),
])
