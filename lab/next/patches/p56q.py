#!/usr/bin/env python3
"""p56q: js55p -> js55q. harness looks at every long step with the prices of its own time; long plans (grind) get it too"""
import sys, shutil, os
S, D = '/tmp/m17/js55p', '/tmp/m17/js55q'
if os.path.exists(D): shutil.rmtree(D)
shutil.copytree(S, D)
def r(f, a, b, n=1):
    p = D + '/' + f; t = open(p).read(); c = t.count(a)
    if c != n: sys.exit('%s: %d times %r' % (f, c, a[:90]))
    open(p, 'w').write(t.replace(a, b))
r('search.js', "M = no.get(x) || new Set(); no.set(x, M); if (a.kind !== 'combat' && !(a.combos && a.combos.length > 1)) return\n          const l =", "M = no.get(x) || new Set(); no.set(x, M); if (a.kind !== 'combat' && !(a.combos && a.combos.length > 1)) return; this.look(p, k); seen = true\n          const l =")
r('search.js', "const SM = this.SUM, kept = this.unworn ||= new WeakMap(), leash = this.leash; let no = kept, late = null; const", "const SM = this.SUM, kept = this.unworn ||= new WeakMap(), leash = this.leash; let no = kept, late = null, seen = false; const")
r('search.js', "} finally { this.leash = leash; this.unworn = kept } return p", "} finally { this.leash = leash; this.unworn = kept; if (seen) this.look(p) } return p")
r('search.js', "const J = { forgo: [8, (p, s) =>", "const J = { ...this.SUM >= 0 && this.gXp[this.SUM] > 0 ? { tabs: [12, (p, s) => this.harness(p, Date.now() + 1000 * s)] } : {}, forgo: [8, (p, s) =>")
r('search.js', "...few ? [] : ['menus', 'campaign', 'rival', 'zeal', 'armour'], 'ration',", "...few ? [] : ['menus', 'campaign', 'rival', 'zeal', 'armour'], ...this.T.step ? [] : ['tabs'], 'ration',")
print('js55q ok')
