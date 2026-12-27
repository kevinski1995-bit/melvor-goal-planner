#!/usr/bin/env python3
"""p56r: js55q -> js55r. sprees: whole stretches of blocks for money, with what is bought among them, go at once; the repair puts back what is needed"""
import sys, shutil, os
S, D = '/tmp/m17/js55q', '/tmp/m17/js55r'
if os.path.exists(D): shutil.rmtree(D)
shutil.copytree(S, D)
def r(f, a, b, n=1):
    p = D + '/' + f; t = open(p).read(); c = t.count(a)
    if c != n: sys.exit('%s: %d times %r' % (f, c, a[:90]))
    open(p, 'w').write(t.replace(a, b))
r('search.js', "  /* the skill that makes most of the GP of a plan */\n", """  /* Blocks for money stand in a row with what they pay for, and none of them can be left out alone: what it paid for asks for the money again (seven hours of Man for Thieving Gloves that the Chef would have paid for pack by pack). So whole stretches of them go at once, with the gloves, the material
     and the bank slots that are bought in between, the longest first, and the repair puts back what is really needed, paid little by little (rounds, parcel). vain: what was tried on a plan of about this length already */
  sprees(p, secs, vain = new Map()) {
    const end = Date.now() + 1000 * secs, leash = this.leash, due = this.due, money = x => x.k === 'do' && x.a !== 'AGI' && x.u[0] !== 'goal' && this.earns(x.u) && !/^(xp|mxp|pool|fill)$/.test(this.meant(x.u)[0] || ''), shop = x => x.k === 'glove' || x.k === 'slots' || x.k === 'ord' || x.k === 'item' && !this.gearItem[x.i] && !this.eqItem[x.i]
    this.leash = 0; try { for (let more = true; more && Date.now() < end;) {
      more = false; const g = p.genes, S = p.snap, l = [], least = Math.max(300, 0.004 * p.T), done = []
      for (let a = 0; a < g.length; a++) if (money(g[a])) for (let k = a, t = 0, gap = 0; k < g.length; k++) { const d = S[k + 1][0] - S[k][0]; if (money(g[k])) { t += d; if (t > least) { let e = k; while (e + 1 < g.length && shop(g[e + 1])) e++; l.push([t, a, e]) } } else if (g[k].k === 'do' && (gap += d) > 1800) break }      // (half an hour of other work may stand in between, it stays)
      for (const [t, a, e] of l.sort((x, y) => y[0] - x[0])) {
        if (Date.now() > end) break; if (done.some(z => z[0] - t < 0.12 * z[0] && (z[1] === a || z[2] === e))) continue; const no = new Set(); for (let k = a; k <= e; k++) if (money(g[k]) || shop(g[k])) no.add(g[k]); let id = ''; for (const x of no) if (x.k === 'do') id += x.a + '|' + (x.c || 0) + '|' + Math.round(x.u[2] / 60) + ' '; done.push([t, a, e]); if (p.T > 0.97 * vain.get(id)) continue; vain.set(id, p.T)
        const q = this.clone(p); q.genes = g.filter(x => !no.has(x)); this.due = Math.min(due || Infinity, Date.now() + 1500); const ok = this.repair(q, p.T - 1, a, 80); this.due = due; if (ok && this.score(q) < this.score(p) - 1) { p = q; more = true; break }
      }
    } } finally { this.leash = leash; this.due = due } return p
  }
  /* the skill that makes most of the GP of a plan */
""")
r('search.js', "      if (S.tabbed !== best && S.count.forgo", """      if (S.spent !== best && left > 0.3 && thrives('sprees', 0.05, 0.25)) {      // money that is earned long before it is needed, or for what pays for itself
        S.spent = best; const p = this.sprees(best, Math.min(1.2, left), S.purse ||= new Map()), s = this.score(p); if (s < was - 1e-6) { best = p; S.vain.clear(); S.dry = 0 } if (Date.now() - t > 5 || s < was - 1e-6) { note('sprees', was, this.score(best), t); if (log && s < was - 1) console.log('   sprees', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); continue }
      }
      if (S.tabbed !== best && S.count.forgo""")
r('search.js', "vend: [8, (p, s) => { const v = S.duds ||= new Set();", "sprees: [8, (p, s) => this.sprees(p, s, S.purse ||= new Map())], vend: [8, (p, s) => { const v = S.duds ||= new Set();")
print('js55r ok')
