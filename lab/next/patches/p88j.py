"""p88j (Denkfehler 105): a fault in one move of the search ended the whole search ("search ended early" in the console, the plan shown stayed, but nothing was looked for any more): restyle asked for a Slayer task in a style of
attack that it does not have. Now it checks that, and a move that breaks off with a fault counts as one that found nothing, says so once, and the search goes on."""
import sys
J=sys.argv[1]; p=J+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("...to(g[j], a) !== x.a && this.act(to(g[j], a)) ? [to(g[j], a)] : []]","...to(g[j], a) !== x.a && this.T.tiers[to(g[j], a)] && this.act(to(g[j], a)) ? [to(g[j], a)] : []]")
r("was = this.score(p); this.vied = true; const q = this[m](p, Math.min(d, left)), s = this.score(q)","was = this.score(p); this.vied = true; const q = this.attempt(m, p, () => this[m](p, Math.min(d, left))), s = this.score(q)")
r("const [d, f] = J[m], p = f(best, Math.min(X[3] && m === 'anneal' ? S.cool = Math.min(8, (S.cool || 0.7) * 1.5) : d, left)), s = this.score(p)","const [d, f] = J[m], now0 = best, p = this.attempt(m, now0, () => f(now0, Math.min(X[3] && m === 'anneal' ? S.cool = Math.min(8, (S.cool || 0.7) * 1.5) : d, left))), s = this.score(p)")
r("try { p = J[m][1](best, d) } finally { this.due = due }","const now0 = best; try { p = this.attempt(m, now0, () => J[m][1](now0, d)) } finally { this.due = due }")
r("  /* The passes for the fights in turn: other monsters for all of them together,","""  /* Move m on plan p. When it breaks off with a fault of its own, it found nothing (that is said once), and the search goes on with the other moves */
  attempt(m, p, f) {
    const K = ['slims', 'loot', 'temp', 'ease', 'under', 'upto', 'leash', 'whole_', 'fresh_', 'until', 'pre_', 'hear_', 'cg_', 'usl', 'due', 'goal', 'close'], w = K.map(k => this[k])
    try { return f() } catch (e) { K.forEach((k, j) => { this[k] = w[j] }); const F = this.faults ||= new Set(); if (!F.has(m)) { F.add(m); console.warn('[Goal Planner] move', m, 'failed', e && (e.stack || e.kind) || e) } return p }
  }
  /* The passes for the fights in turn: other monsters for all of them together,""")
open(p,'w').write(s)
