#!/usr/bin/env python3
"""p60i.py <js dir>: a goal planned on its own (chapter) while early slots are fixed (slotsBy): when the rest of the plan gets them a little later, it was thrown away as 'late' (one of eight searches for kko's 28 goals stayed at 658 h instead of 555 h). Now it is tried once more without that rule, and the slots are worked out anew for the result (roomy)"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
rep("""if (this.slotsBy) Q.slotsBy = this.slotsBy; if (this.sure) Q.sure = this.sure
    let a = Q.plan(g.filter(x => !c.mine(x)).map(x => ({ ...x }))); Q.due = Date.now() + 700 * secs; if (!Q.repair(a, p.T, 0, 300)) return say(['rest ' + (a.why && a.why.kind)]);""","""const by = this.slotsBy; if (by) Q.slotsBy = by; if (this.sure) Q.sure = this.sure
    /* early slots that the rest gets a little later: once more without the rule for them (this.slotsBy null: they are worked out anew for the result) */
    const fit = (P, genes, lim) => { let q = P.plan(genes.map(x => ({ ...x }))); if (P.repair(q, lim, 0, 300)) return q; const why = q.why; if (!P.slotsBy || !why || why.kind !== 'late') { this.why_ = why; return null } P.slotsBy = null; q = P.plan(genes.map(x => ({ ...x }))); if (P.repair(q, lim, 0, 300)) return q; this.why_ = q.why; return null }
    Q.due = Date.now() + 700 * secs; let a = fit(Q, g.filter(x => !c.mine(x)), p.T); if (!a) return say(['rest ' + (this.why_ && this.why_.kind)]);""")
rep("""const q = this.plan([...a.genes.map(x => ({ ...x })), ...w.genes.map(x => ({ ...x }))]); if (!this.repair(q, p.T - 1, 0, 300)) return say(['rest', +(a.T / 3600).toFixed(2), 'alone', +(w0 / 3600).toFixed(2), +(w.T / 3600).toFixed(2), 'together ' + (q.why && q.why.kind)])""","""const q = fit(this, [...a.genes, ...w.genes], p.T - 1); if (!q) { this.slotsBy = by; return say(['rest', +(a.T / 3600).toFixed(2), 'alone', +(w0 / 3600).toFixed(2), +(w.T / 3600).toFixed(2), 'together ' + (this.why_ && this.why_.kind)]) }""")
rep("""this.due = due; return this.score(q) < this.score(p) ? q : p
  }""","""this.due = due; if (this.score(q) < this.score(p)) return q; this.slotsBy = by; return p
  }""")
open(f,'w').write(s); print('p60i ok')
