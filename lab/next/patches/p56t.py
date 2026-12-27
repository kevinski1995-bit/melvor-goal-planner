#!/usr/bin/env python3
"""p56t: js55r -> js55t. makeup: what is no longer bought needs no money. sprees: a hunt for a piece of equipment that pays for what is bought behind it is a block for money, too; blocks that wore the gloves of the stretch as long as there were some buy their own;
the last block of a plan runs until the goal is there"""
import sys, shutil, os
S, D = '/tmp/m17/js55r', '/tmp/m17/js55t'
if os.path.exists(D): shutil.rmtree(D)
shutil.copytree(S, D)
def r(f, a, b, n=1):
    p = D + '/' + f; t = open(p).read(); c = t.count(a)
    if c != n: sys.exit('%s: %d times %r' % (f, c, a[:90]))
    open(p, 'w').write(t.replace(a, b))
r('planner.js', "const F = B.funds ||= B.snap.map(x => this.funds(x[1])), paid = new Set(g.slice(0, z.k)); let done = 0; now = this.funds(s)      // done: purchases that come earlier now",
  "const F = B.funds ||= B.snap.map(x => this.funds(x[1])), paid = new Set(g.slice(0, z.k)), left = new Set(g); let done = 0; now = this.funds(s)      // done: purchases that come earlier now, or not at all any more")
r('planner.js', "if (paid.has(x)) done += Math.max(0, F[m] - F[m + 1]);", "if (paid.has(x) || x.k !== 'do' && !left.has(x)) done += Math.max(0, F[m] - F[m + 1]);")
r('search.js', "money = x => x.k === 'do' && x.a !== 'AGI' && x.u[0] !== 'goal' && this.earns(x.u) && !/^(xp|mxp|pool|fill)$/.test(this.meant(x.u)[0] || ''), shop = x => x.k === 'glove' || x.k === 'slots' || x.k === 'ord' || x.k === 'item' && !this.gearItem[x.i] && !this.eqItem[x.i]\n",
  "shop = x => x.k === 'glove' || x.k === 'slots' || x.k === 'ord' || x.k === 'item' && !this.gearItem[x.i] && !this.eqItem[x.i], G = this.goal, gears = (y, no) => { const a = y.k === 'do' && y.c && y.a !== 'AGI' && this.act(y.a), c = a && a.combos && a.combos[y.c]; return !!c && [...no].some(x => x.k === 'glove' && (c.gear || []).includes(x.i)) }\n")
r('search.js', "more = false; const g = p.genes, S = p.snap, l = [], least = Math.max(300, 0.004 * p.T), done = []\n",
  "more = false; const g = p.genes, S = p.snap, l = [], least = Math.max(300, 0.004 * p.T), done = [], hunts = new Set(), money = x => x.k === 'do' && x.a !== 'AGI' && (hunts.has(x) || x.u[0] !== 'goal' && this.earns(x.u) && !/^(xp|mxp|pool|fill)$/.test(this.meant(x.u)[0] || ''))\n"
  "      for (let k = 0; k + 1 < g.length; k++) { const x = g[k]; if (x.k !== 'do' || x.a === 'AGI' || x.u[0] !== 'have' || !this.gearItem[x.u[1]] && !this.eqItem[x.u[1]] || !shop(g[k + 1])) continue; const won = this.funds(S[k + 1][1]) - this.funds(S[k][1]); let e = k + 1; while (e < g.length && shop(g[e])) e++; if (won > 0 && this.funds(S[k + 1][1]) - this.funds(S[e][1]) > 0.5 * won) hunts.add(x) }      // (hours of Man for the Boots of Stealth: they pay for the gloves behind it)\n")
r('search.js', "const q = this.clone(p); q.genes = g.filter(x => !no.has(x)); this.due = Math.min(due || Infinity, Date.now() + 1500);",
  "const q = this.clone(p), n = g.length - 1; q.genes = g.map((x, k) => { if (k < a || x.k !== 'do') return x; let y = x; if (x.e && gears(x, no)) { const { e, ...z } = x; y = z } if (k === n && x.u[0] === 'gp' && !(G.gp > 0)) y = { ...y, u: ['goal'] }; return y }).filter((x, k) => k === n || !no.has(g[k])); this.due = Math.min(due || Infinity, Date.now() + 1500);")
print('js55t ok')
