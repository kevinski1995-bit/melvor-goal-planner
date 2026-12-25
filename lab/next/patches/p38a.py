# p38a: estimates of fights work at rounded levels (blur 2), and which monsters of a tier are worth a task is kept for about the same levels, whatever the gear and the prayers (blur 1 and 2). How a plan plays (blur 0) stays as it was
import sys
D=sys.argv[1]
def load(n):
    global f,s
    f=f'/tmp/m17/{D}/{n}.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
load('core')
rep("    if (!this.wide) [lvA, eq, ek] = this.narrow(a, at, lvA, eq, ek, v.wear, others !== 0 || v.task || a.dung !== undefined)\n","    if (!this.wide) [lvA, eq, ek] = this.narrow(a, at, lvA, eq, ek, v.wear, others !== 0 || v.task || a.dung !== undefined)\n    if (this.blur > 1 && free) lvA = lvA.map((l, n) => l > 97 || this.cs[n] === this.SLAY ? l : this.cs[n] === this.DEF || this.cs[n] === this.HP ? 4 * Math.round(l / 4) : 3 * Math.round(l / 3))      // only an estimate: about these levels, so it is found again more often\n")
rep("const one = q ? v.t2 ??= this.vary(v, { task: 1, acc: 0 }) : v.t3 ??= this.vary(v, { acc: 0 }), [mask, N, open] = this.assign(st, q), acts = this.tierAct[q][a.style], l = this.rank(st, a, lvA, eq, ek, one, mask, open)","const pair = v => q ? v.t2 ??= this.vary(v, { task: 1, acc: 0 }) : v.t3 ??= this.vary(v, { acc: 0 }), one = pair(v), [mask, N, open] = this.assign(st, q), acts = this.tierAct[q][a.style], l = this.rank(st, a, lvA, eq, ek, this.blur ? pair(this.vars[0]) : one, mask, open)")
rep("  /* the monsters of a tier by experience (or coins) per second of a task, from levels rounded down: [{ n: place, x, c: experience and coins per second, t: seconds of a task }] */","  /* the monsters of a tier by experience (or coins) per second of a task, from levels rounded down: [{ n: place, x, c: experience and coins per second, t: seconds of a task }]. For an estimate (blur) the order without prayers and with\n     the first gear at about these levels will do: working it out anew for every prayer and every piece took more than half of all the time that went into estimates of fights */")
rep("const T = this.T, q = a.tasks, lv = lvA.map(l => l < 10 || l > 98 ? l : l - l % 4), acts = this.tierAct[q][a.style], key = `${a.key}|${lv.join()}|${ek}|${one}|${mask}|${this.ownMods(st).id}|${lvA[this.cs.indexOf(this.SLAY)] >= T.slay[q].level ? 1 : 0}`;","const T = this.T, q = a.tasks, B = this.blur, lv = lvA.map((l, n) => l < 10 || l > 98 ? l : B ? this.cs[n] === this.DEF || this.cs[n] === this.HP ? l - l % 10 : l - l % 6 : l - l % 4), acts = this.tierAct[q][a.style], on = lvA[this.cs.indexOf(this.SLAY)] >= T.slay[q].level ? 1 : 0, key = B ? `~${a.key}|${lv.map((l, n) => this.cs[n] === this.SLAY ? 0 : l).join()}|${mask}|${on}` : `${a.key}|${lv.join()}|${ek}|${one}|${mask}|${this.ownMods(st).id}|${on}`;")
open(f,'w').write(s)
load('planner')
rep("  fightsOf(S, a, kind = '') {      // kind: only the variants that wear a certain piece (extraVars)\n    let l = S.acts.get(kind + a.idx); if (l) return l; S.acts.set(kind + a.idx, l = []);","  fightsOf(S, a, kind = '') { const l = S.acts.get(kind + a.idx); if (l) return l; const b = this.blur; this.blur = 2; try { return this.fightsOf_(S, a, kind) } finally { this.blur = b } }\n  fightsOf_(S, a, kind) {      // kind: only the variants that wear a certain piece (extraVars)\n    const l = []; S.acts.set(kind + a.idx, l);")
rep("  /* what fights","  /* what fights",s.count("  /* what fights"))
open(f,'w').write(s)
load('search')
# a forecast of one fight
rep("\n  foes(style) {","\n  /* a fight as the passes for the fights see it (blur, see rank in core.js): the record or null */\n  bouted(st, a, lv, eq, ek, free, c, blur = 1) { const b = this.blur; this.blur = blur; try { const r = this.fight(st, a, lv, eq, ek, free, c); return !r || typeof r === 'string' ? null : r } finally { this.blur = b } }\n  foes(style) {")
i=s.index("\n  zeal(p, secs"); j=s.index("\n  }\n",i); z=s[i:j]; a="f = c => { const r = this.fight(st, a, undefined, undefined, undefined, null, c); return !r || typeof r === 'string' ? null : r }"; assert z.count(a)==1; z=z.replace(a,"f = c => this.bouted(st, a, undefined, undefined, undefined, null, c)"); s=s[:i]+z+s[j:]
i=s.index("\n  rival(p, secs"); j=s.index("\n  }\n",i); z=s[i:j]; a="f = (a, c, free = null) => { const r = this.fight(st, a, lv, eq, ek, free, c); return !r || typeof r === 'string' ? null : r }"; assert z.count(a)==1; z=z.replace(a,"f = (a, c, free = null) => this.bouted(st, a, lv, eq, ek, free, c, free ? 2 : 1)"); s=s[:i]+z+s[j:]
i=s.index("\n  restyle(p, secs"); j=s.index("\n  }\n",i); z=s[i:j]; a="r = this.fight(s0, act, undefined, undefined, undefined, null, x.c || 0); if (!r || typeof r === 'string') continue"; assert z.count(a)==1; z=z.replace(a,"r = this.bouted(s0, act, undefined, undefined, undefined, null, x.c || 0); if (!r) continue"); s=s[:i]+z+s[j:]
rep("r0 = this.fight(s, a, lv, eq, ek, HERE, x.c || 0), n0 = typeof r0 !== 'string' && r0.need > 0 ? r0.need : 0; return (pr, pot, fam) => { const c = this.vary(v, { pr, pot, fam }), r = this.fight(s, a, lv, eq, ek, HERE, c); if (typeof r === 'string') return null;","r0 = this.bouted(s, a, lv, eq, ek, HERE, x.c || 0), n0 = r0 && r0.need > 0 ? r0.need : 0; return (pr, pot, fam) => { const c = this.vary(v, { pr, pot, fam }), r = this.bouted(s, a, lv, eq, ek, HERE, c); if (!r) return null;")
open(f,'w').write(s); print('p38a ok')
