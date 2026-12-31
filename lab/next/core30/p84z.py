# p84z (31.12.): the costly part of a fight (which gear, blow by blow) is kept apart from what is eaten: in the repair of plans with Impending Darkness half of all fights were worked out again only because another food was the largest in the bank (1'557 fights, 746 different ones, 13 of 21 s)
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
def r(x, y, n=1):
    global s
    assert s.count(x) == n, (s.count(x), x[:90]); s = s.replace(x, y)
s = rd('core.js')
r("R[k] ||= { one: new Store(n), set: new Store(n / 4),", "R[k] ||= { one: new Store(n), top: new Store(n / 2), set: new Store(n / 4),")
r("arms = worn => this.raw ? null : sp && sp.spec || this.specials(worn, at); let top = null, why = ''; const way = []\n", "arms = worn => this.raw ? null : sp && sp.spec || this.specials(worn, at); let top = null, why = ''; const way = []\n    /* (which gear and how the fight goes does not depend on the food, the bones and who eats: kept on its own) */\n    const Q = (this.fights ||= this.shared()).top, K0 = `${a.key}|${swap}|${lvA.join()}|${ek}|${sp ? sp.id : ''}|${free && !free.exact ? 'F' : 'R'}|${om.id}|${v.no ??= this.vars.indexOf(v)}|${others}|${tank}|${this.trial ? 1 : 0}`, had = Q.get(K0); if (had) { top = had[0]; why = had[1] }\n")
r("    if (area >= 0) { const c = eq.map(n => T.eq[n]).find(", "    if (!had && area >= 0) { const c = eq.map(n => T.eq[n]).find(")
r("    for (const [must, l] of tries) {\n      if (swap) {", "    if (!had) for (const [must, l] of tries) {\n      if (swap) {")
r("if (f) top = [f, worn, am] } }\n    if (!top) { if (swap || why || tank > 2)", "if (f) top = [f, worn, am] } }\n    if (!had) Q.set(K0, [top, why])\n    if (!top) { if (swap || why || tank > 2)")
wr('core.js', s)
