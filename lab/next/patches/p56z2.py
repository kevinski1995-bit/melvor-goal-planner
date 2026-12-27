#!/usr/bin/env python3
"""p56z2: js55z -> js56a. two familiars in a fight whose synergy is not unlocked yet work side by side (name ..#apart): the game allows it, and every tablet used brings its experience. As soon as the marks are there it is the synergy (fight)"""
import sys, shutil, os
S, D = '/tmp/m17/js55z', '/tmp/m17/js56a'
if os.path.exists(D): shutil.rmtree(D)
shutil.copytree(S, D)
def r(f, a, b, n=1):
    p = D + '/' + f; t = open(p).read(); c = t.count(a)
    if c != n: sys.exit('%s: %d times %r' % (f, c, a[:90]))
    open(p, 'w').write(t.replace(a, b))
r('core.js', "wear = NONE, acc = 0, lam = 0) {      // lam:", "wear = NONE, acc = 0, lam = 0, apart = 0) {      // apart: the synergy of the two familiars is not there yet; lam:")
r('core.js', "const T = this.T, name = pr.map(p => T.prayers[p].id).join('+')", "if (fam.length < 2) apart = 0; const T = this.T, name = pr.map(p => T.prayers[p].id).join('+')")
r('core.js', "sy = fam.length > 1 ? T.csyn.find(s => s.a === fam[0] && s.b === fam[1]) : null", "sy = fam.length > 1 && !apart ? T.csyn.find(s => s.a === fam[0] && s.b === fam[1]) : null")
r('core.js', "this.vars.push({ name, pr, pot, task, fam, aur, cur, con, spl, wear, acc, lam,", "this.vars.push({ name, pr, pot, task, fam, aur, cur, con, spl, wear, acc, lam, apart,")
r('core.js', "vary(v, o) { const w = { ...v, ...o }; return this.variant(w.pr, w.pot, w.task, w.fam, w.aur, w.cur, w.con, w.spl, w.wear, w.acc, w.lam) }",
  """vary(v, o) { const w = { ...v, ...(o.fam ? { apart: 0 } : {}), ...o }; return this.variant(w.pr, w.pot, w.task, w.fam, w.aur, w.cur, w.con, w.spl, w.wear, w.acc, w.lam, w.apart) }
  /* do these two familiars still lack the marks for their synergy? */
  unlinked(st, fam) { if (fam.length < 2) return 0; const a = Math.min(...fam), b = Math.max(...fam), y = this.T.csyn.find(s => s.a === a && s.b === b); return y && y.reqs.every(q => this.has(st, q)) ? 0 : 1 }""")
r('core.js', "ex.includes('fast') ? 1 : ex.includes('safe') ? 2 : 0)\n", "ex.includes('fast') ? 1 : ex.includes('safe') ? 2 : 0, ex.includes('apart') ? 1 : 0)\n")
r('core.js', "    const T = this.T, at = T.styles[a.style].at, v = this.vars[c], eq0 = eq; let sp = null, food = -1, bone = -1\n", "    if (this.vars[c].apart && !this.unlinked(st, this.vars[c].fam)) c = this.vars[c].t4 ??= this.vary(this.vars[c], { apart: 0 })\n    const T = this.T, at = T.styles[a.style].at, v = this.vars[c], eq0 = eq; let sp = null, food = -1, bone = -1\n")
t = open(D + '/core.js').read(); a = "(task ? '#task' : '')"; assert t.count(a) == 1, t.count(a); open(D + '/core.js', 'w').write(t.replace(a, "(apart ? '#apart' : '')" + ' + ' + a))
r('search.js', "const one = [], syn = new Set(T.csyn.map(y => y.a + '|' + y.b)), now = this.fight(", "const one = [], now = this.fight(")
r('search.js', "for (const b of L.slice(n + 1)) if (!syn.has(a + '|' + b)) go({ fam: [a, b] }) }) }      // two that have no synergy work side by side as well,", "for (const b of L.slice(n + 1)) if (this.unlinked(s, [a, b])) go({ fam: [a, b], apart: 1 }) }) }      // two without the marks for their synergy work side by side as well,")
r('search.js', "const c = this.vary(v, { pr, pot, fam })", "const c = this.vary(v, { pr, pot, fam, apart: this.unlinked(s, fam) })")
r('planner.js', "const dear = (t, o) => { if (this.close || this.lends) return;", "const dear = (t, o) => { if (this.close || this.lends || this.bold) return;")      # (harness: the whole plan decides whether tablets are worth it, their experience counts too)
r('search.js', "for (const y of l) if (y.a === x.a) no.set(y, new Set(M)); if (this.repair(q, (won || p).T, k, 60) && this.score(q) < this.score(won || p) - 1e-6) won = q } return won }", "for (const y of l) if (y.a === x.a) no.set(y, new Set(M)); this.bold = true; let ok; try { ok = this.repair(q, (won || p).T, k, 60) } finally { this.bold = false } if (ok && this.score(q) < this.score(won || p) - 1e-6) won = q } return won }")
print('js56a ok')
