"""p83v (on js83z): the event Impending Darkness: what is worn against a monster in the last round is worn in the rounds before, too, where it is weaker. Working it out anew for each of the five rounds was most of the time of a look at the event
(the kind of attack and the prayers were kept already)"""
import sys
D=sys.argv[1].rstrip('/')+'/'; p=D+'core.js'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("look = (l, free) => l.map(([s, k]) => [sub(s), this.fight(st, sub(s), lvA, eq, ek, free, k), [s, k]])","look = (l, free, on = null) => l.map(([s, k]) => [sub(s), this.fight(st, sub(s), lvA, on || eq, on ? on.join() : ek, free, k), [s, k]])")
rep("run = l => { if (free || l.length < 2) return look(l, free)[0];","run = (l, on) => { if (free || l.length < 2) return look(l, free, on)[0];")
rep("const o = way.has(id) && run([way.get(id)]) || run(all(b, T.mon[m])); if (o) { way.set(id, o[2]);",
    "const w0 = way.get(id), o = w0 && (run([w0], w0.on) || run([w0])) || run(all(b, T.mon[m])); if (o) { if (!w0 || w0[0] !== o[2][0]) { const g = new Set([...o[1].worn, o[1].pas]); o[2].on = eq.filter(n => g.has(T.eq[n].i)); way.set(id, o[2]) }")
open(p,'w').write(s); print('ok core')
