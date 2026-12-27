#!/usr/bin/env python3
"""p56p: js55o -> js55p. leavings also for steps that make a thing (Ent tablets out of 1'200 Magic Logs that were cut for them for three hours, while 20'000 Yew Logs lie in the bank)"""
import sys, shutil, os
S, D = '/tmp/m17/js55o', '/tmp/m17/js55p'
if os.path.exists(D): shutil.rmtree(D)
shutil.copytree(S, D)
def r(f, a, b, n=1):
    p = D + '/' + f; t = open(p).read(); c = t.count(a)
    if c != n: sys.exit('%s: %d times %r' % (f, c, a[:90]))
    open(p, 'w').write(t.replace(a, b))
L = open(S + '/search.js').read(); i = L.index('  leavings(p, secs = 3'); j = L.index('  tarry(p, secs = 3'); B = L[i:j]
def q(a, b, n=1):
    global B; c = B.count(a)
    if c != n: sys.exit('leavings: %d times %r' % (c, a[:90]))
    B = B.replace(a, b)
q("known.set(x, null); const A = p.snap[k][1], B = p.snap[k + 1][1], D = p.snap[k + 1][0] - p.snap[k][0]; if (x.k !== 'do' || !(D > least)", "known.set(x, null); const A = p.snap[k][1], B = p.snap[k + 1][1], D = p.snap[k + 1][0] - p.snap[k][0]; if (x.k !== 'do' || !(D > (x.u[0] === 'have' ? 60 : least))")
q("const [w, s] = this.aim(x.u); if (w !== 'xp') return null; const st", "const [w, s] = this.aim(x.u), th = w === 'have'; if (w !== 'xp' && !(th && x.u[0] === 'have')) return null; const st")      # th: the step makes a thing that has several recipes
q("if (!a || a.kind === 'combat' || a.kind === 'course' || a.skill !== s) return null; const dx = B.xp[s] - A.xp[s]; if (!(dx > 1)) return null", "if (!a || a.kind === 'combat' || a.kind === 'course' || (th ? !(a.inp && a.inp.length) || !a.out.length || a.out[0][0] !== s : a.skill !== s)) return null; const dx = th ? B.items[s] - A.items[s] : B.xp[s] - A.xp[s]; if (!(dx > (th ? 0.5 : 1))) return null")
q("if (r0.iq[n] > 0) { const i = r0.it[n], h", "if (r0.iq[n] > 0 && !(th && r0.it[n] === s)) { const i = r0.it[n], h")
q("for (const z of this.src_.xp.get(s) || []) {", "for (const z of (th ? this.src_.item : this.src_.xp).get(s) || []) {")
q("v = this.xpr(b, r, s); if (!(v > 0)) continue; let t = most", "v = th ? this.item(r, s) : this.xpr(b, r, s); if (!(v > 0)) continue; let t = most")
q("o = { s, dx, x0: A.xp[s], own,", "o = { s, dx, th, x0: th ? A.items[s] : A.xp[s], own,")
q("u: x.u[0] === 'xp' ? ['xp', o.s, F > 0.97", "u: x.u[0] === 'xp' || o.th ? [x.u[0], o.s, F > 0.97")
t = L[:i] + B + L[j:]; open(D + '/search.js', 'w').write(t)
print('js55p ok')
