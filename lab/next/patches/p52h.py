# p52h: with more equipment to choose from a fight in the Mist was lost that had been won with less: the choice of what to wear did not know that every attack takes one more percent of the maximum hitpoints, so that a long fight in thick armour is lost, too.
# Only a further try after all others are lost: no fight that is won now changes, stored plans play as before
import sys
d=sys.argv[1]
def patch(f,rs):
    p=f'{d}/{f}'; s=open(p).read()
    for a,b,n in rs:
        assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
patch('core.js',[
 ("for (let t = 0; t < 4 && !z; t++) { const d = this.gearUp(b,","for (let t = 0, w = T.mon[m].afflict ? 5 : 4; t < w && !z; t++) { const d = this.gearUp(b,",1),
 ("return z === 'food' ? z : typeof z === 'string' ? 'no' : this.fight_(","return z === 'food' ? z : typeof z === 'string' ? (T.mon[a.mon].afflict || D && D.mons.some(y => T.mon[y[0]].afflict) ? this.fight_(a, lvA, eq, ek, sp, at, food, free, om, v, bone, others, rich, swap, 4) : 'no') : this.fight_(",1),
])
patch('arms.js',[
 ("const lim = top * K.thin * (1 - 0.1 * K.tank); if (big >= lim) lost += 5 + 3 * big / lim",
  "let lim = top * K.thin * (1 - 0.1 * K.tank); if (K.tank > 3) { const n = K.m.afflict * kill / (miv + K.long) * (K.sure + (1 - K.sure) * h); lim = Math.max(0.01, 1 - (n + 2.3 * Math.sqrt(n)) / 100) * top } if (big >= lim) lost += 5 + 3 * big / lim",1),
 ("- lost + K.tank * 0.01 * f[DR]","- lost + (K.tank > 3 ? 0 : K.tank * 0.01 * f[DR])",1),
 # the last try also looks at weapons that are worse in every number but have a special attack (Glacia Godsword stuns, the stronger Ragnar Godsword does not), each of them in the fight itself
 ("let best = null; const more = [], held = new Set(","let best = null; const last = tank > 3, W0 = last ? G.all : G.weapons, more = [], held = new Set(",1),
 ("me && me.slot === 'Shield' && !(open && this.pas[me.i]) ? G.weapons.filter(w => !w.two) : G.weapons","me && me.slot === 'Shield' && !(open && this.pas[me.i]) ? W0.filter(w => !w.two) : W0",1),
 ("for (const [, w] of l.slice(0, 3)) { const q = climb(lock, null, [w], o)","for (const [, w] of last ? l.filter((z, n) => n < 3 || this.specials([z[1].e], at)) : l.slice(0, 3)) { const q = climb(lock, null, [w], o)",1),
 ("const near = more.filter(o => o.v > more[0].v - 0.1).slice(0, 4);","const near = last ? more : more.filter(o => o.v > more[0].v - 0.1).slice(0, 4);",1),
])
