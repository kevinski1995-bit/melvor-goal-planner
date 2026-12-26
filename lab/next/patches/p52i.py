# p52i: Ocean Song was asked for to win Into the Mist, but its fragments only drop where the Mist has been cleared: the repair went round in circles and the plan grew to thousands of steps
import sys
d=sys.argv[1]
def patch(f,rs):
    p=f'{d}/{f}'; s=open(p).read()
    for a,b,n in rs:
        assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
patch('planner.js',[
 ("  spoil(i) { return !!this.byItem","""  /* what can only be had once fight a is won: it drops there or in a place that opens with it, or is bought or upgraded with what drops there. No help to win it for the first time. A function of the item, or null: nothing is shut off */
  walls(st, a) {
    const T = this.T, name = b => b.dung === undefined ? b.mon : T.dung[b.dung].id.replace(/\\/(mob|\\d+)$/, ''), id = name(a), n = a.dung === undefined ? -1 : T.items.indexOf('cleared:' + id); if (!this.byItem || id === undefined || n >= 0 && this.has(st, [2, n, 1])) return null
    const m = this.walls_ ||= new Map(); let z = m.get(id); if (z) return z; const seen = new Map([[n, true]]), all = (q, d) => q[0] === 2 && shut(q[1], d)
    const shut = (i, d = 0) => { let v = seen.get(i); if (v !== undefined || d > 6) return !!v; seen.set(i, false); const s = this.shop.get(i), l = this.byItem.get(i); v = s ? s[3].some(q => all(q, d + 1)) || s[4].some(([j]) => shut(j, d + 1)) : !!l && l.length > 0 && !this.makers(i).length && l.every(b => name(b) === id || b.reqs.some(q => all(q, d + 1))); seen.set(i, v); return v }
    m.set(id, z = i => shut(i)); return z
  }
  spoil(i) { return !!this.byItem""",1),
 ("    const haste = this.hasty && !far, late = () =>","    const wall = this.walls(st, a0), haste = this.hasty && !far, late = () =>",1),
 ("&& this.deep(T.eq[n].i) <= top :","&& this.deep(T.eq[n].i) <= top && !wall?.(T.eq[n].i) :",1),
 ("this.byItem?.has(T.eq[n].i) || this.unit(T.eq[n].i) < 1e16))))","this.byItem?.has(T.eq[n].i) || this.unit(T.eq[n].i) < 1e16) && !wall?.(T.eq[n].i))))",1),
])
patch('core.js',[("this.low_ = ","this.walls_ = this.low_ = ",1)])
