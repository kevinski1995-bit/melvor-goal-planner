#!/usr/bin/env python3
"""p86k.py <js folder>: a fight was worked out again, blow by blow, for every other kind of food and of bones, although both only matter once it is known how much has to be healed and how many points the prayers take. An event eats up one kind of
food after the other, so half of all fights worked out for a plan with Impending Darkness were such repetitions. What is known of a fight is now kept without them (`bout`)"""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
F='this.fight_(a, lvA, eq, ek, sp, at, food, free, om, v, bone, others, rich, swap'
sub('core.js',[
("event: new Store(n), set: new Store(n / 4)","event: new Store(n), bout: new Store(n / 2), set: new Store(n / 4)"),
("try { r = "+F+") } finally { this.rough = false }","try { r = "+F+", 0, this.rough ? '' : `${a.key}|${swap}|${lvA.join()}|${ek}|${sp ? sp.id : ''}|${om.id}|${c}|${others}`) } finally { this.rough = false }"),
("bone, others, rich = false, swap = 0, tank = 0) {      // tank: lost","bone, others, rich = false, swap = 0, tank = 0, same = '') {      // same: the key of the fight without food and bones, what is known of it is kept under it. tank: lost"),
("    const T = this.T, D = a.dung === undefined ? null : T.dung[a.dung], area = this.areaItem(a), fix = sp && sp.staff ? [...v.wear, sp.staff] : v.wear, ml = ","    const B = same ? this.fights.bout : null, had = B && !tank ? B.get(same) : undefined; if (typeof had === 'string') return had\n    const T = this.T, D = a.dung === undefined ? null : T.dung[a.dung], area = had ? -1 : this.areaItem(a), fix = sp && sp.staff ? [...v.wear, sp.staff] : v.wear, ml = "),
("this.specials(worn, at); let top = null, why = ''; const way = []","this.specials(worn, at); let top = had || null, why = ''; const way = []"),
("    for (const [must, l] of tries) {\n      if (swap) {      // every monster","    if (!had) for (const [must, l] of tries) {\n      if (swap) {      // every monster"),
("    if (!top) { if (swap || why || tank > 2) return why || 'no'; if (tank) return "+F+", tank + 1); const z = "+F+", 3); return z === 'food' ? z : typeof z === 'string' ? (T.mon[a.mon].afflict || D && D.mons.some(y => T.mon[y[0]].afflict) ? "+F+", 4) : 'no') : "+F+", 1) } const [f, worn, am, outs] = top",
 "    if (!top) { const more = () => { if (swap || why || tank > 2) return why || 'no'; if (tank) return "+F+", tank + 1, same); const z = "+F+", 3, same); return z === 'food' ? z : typeof z === 'string' ? (T.mon[a.mon].afflict || D && D.mons.some(y => T.mon[y[0]].afflict) ? "+F+", 4, same) : 'no') : "+F+", 1, same) }, z = more(); if (B && !tank && typeof z === 'string' && z !== 'food') B.set(same, z); return z }\n    if (B && !had && !(tank && food < 0 && !free)) B.set(same, top); const [f, worn, am, outs] = top"),
])
print('p86k ok')
