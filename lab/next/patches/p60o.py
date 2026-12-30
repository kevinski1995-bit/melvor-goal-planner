# p60o.py <js folder>: tablets in long plans. strive: more time for them (harness) while a good part of the plan trains Summoning on purpose. HV (environment, letters): h = the line with that training at the end is kept from call to call, c = it is cleaned when it is made, n = a big saving that is a little longer at first is cleaned before it is judged
import sys,os
J=sys.argv[1]; f=J+'/search.js'; s=open(f).read(); HV=os.environ.get('HV','h')
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""      if (S.tabbed !== best && S.count.forgo && S.rest === false && left > 0.3 && this.SUM >= 0 && thrives('tabs', 0.04, 0.2)) {      // tablets for the long steps, as long as the plan trains Summoning on purpose
        S.tabbed = best; const p = this.harness(best, Date.now() + 1000 * Math.min(1.2, left)), s = this.score(p); if (s < was - 1e-6) { best = p; S.vain.clear(); S.dry = 0 } if (Date.now() - t > 5 || s < was - 1e-6) {""",
"""      const drill = S.tabbed !== best && S.count.forgo && left > 0.3 && this.SUM >= 0 ? this.drilled(best) : -1, much = drill > 0.1; if (drill >= 0 && (much || S.rest === false) && (S.hot || thrives('tabs', much ? 0.12 : 0.04, much ? 0.4 : 0.2))) {      // tablets for the long steps, as long as the plan trains Summoning on purpose. More of the time while that is a good part of the plan, and again at once as long as it gains more per second than the rest (28 goals of kko: 520 -> 465 h in 18 s; a call of 1.2 s only gets ready)
        const most = Math.min(much ? 6 : 1.2, left), p = this.harness(best, Date.now() + 1000 * most), s = this.score(p), d = Math.max(0.05, (Date.now() - t) / 1000); if (!much || d < 0.95 * most) S.tabbed = best; { let g = 0, n = 0; for (const m in S.count) if (m !== 'tabs') { n += S.count[m][1]; g += S.count[m][2] } S.hot = much && Math.log(was / Math.min(was, s)) / d > Math.max(2e-4, g / Math.max(0.1, n)) }
        if (s < was - 1e-6) { best = p; S.vain.clear(); S.dry = 0 } if (Date.now() - t > 5 || s < was - 1e-6) {""")
r("""  /* The search goes on for secs seconds from plan p. Two kinds of work""","""  /* the part of the plan that trains Summoning for its own sake */
  drilled(p) { let t = 0; p.genes.forEach((x, k) => { if (x.k === 'do' && x.u[0] === 'xp' && x.u[1] === this.SUM) t += p.snap[k + 1][0] - p.snap[k][0] }); return t / p.T }
  /* The search goes on for secs seconds from plan p. Two kinds of work""")
if 'h' in HV:
    r("""const top = this.gXp[SM], k = top > 0 ? p.genes.findIndex(x => mine(x) && x.u[2] >= top - 1) : -1; if (k >= 0 && p.genes.slice(k + 1)""",
"""let B = long ? this.hind_ : null; if (B && (B.over ? Math.abs(p.T / B.from - 1) > 0.02 : !(this.score(B.q) < 1.15 * this.score(p)))) B = this.hind_ = null; if (B && !B.over && B.by !== this.slotsBy) { const q = this.plan(B.q.genes.map(x => x)); if (this.repair(q, 1.2 * p.T, 0, 60)) { B.q = q; B.by = this.slotsBy } else B = this.hind_ = null }
      const top = this.gXp[SM], k = !B && top > 0 ? p.genes.findIndex(x => mine(x) && x.u[2] >= top - 1) : -1; if (k >= 0 && p.genes.slice(k + 1)""")
    r("""if (this.score(q) < 1.001 * this.score(p)) p = q; else late = q } }""","""if (this.score(q) < 1.001 * this.score(p)) p = q; else if (long) { const y = CLEAN; if (this.score(y) < this.score(p) - 1e-6) p = y; else B = this.hind_ = { q: y, no: new WeakMap(), from: p.T, over: false, by: this.slotsBy } } else late = q } }""".replace('CLEAN','this.forgo(this.excess(q, 0.4), 0.6, () => {}).p' if 'c' in HV else 'q'))
    r("""      if (late) { const stop = end; end = Date.now() + 0.6 * (stop - Date.now()); this.unworn = no = new WeakMap(); const q = wear(late); end = stop; this.unworn = no = kept; if (this.score(q) < this.score(p) - 1e-6) p = q } p = wear(p)""",
"""      if (late || B && !B.over) { const stop = end; end = Date.now() + 0.6 * (stop - Date.now()); this.unworn = no = B ? B.no : new WeakMap(); const q = wear(B ? B.q : late); if (B) { B.q = q; B.over = Date.now() < end } end = stop; this.unworn = no = kept; if (this.score(q) < this.score(p) - 1e-6) { p = q; this.hind_ = null } } p = wear(p)""")
if 'n' in HV:
    r("""const put = (p, k, x, c) => { const M = no.get(x); M.add(c); let won = null, paid = false;""","""const put = (p, k, x, c, gain = 0) => { const M = no.get(x); M.add(c); let won = null, paid = false, near = null;""")
    r("""if (ok && this.score(q) < this.score(won || p) - 1e-6) { won = q; if (m === 1) paid = true } } return won }""","""if (ok && this.score(q) < this.score(won || p) - 1e-6) { won = q; if (m === 1) paid = true } else if (!ok && q.why && q.why.kind === 'late') near = l }
        if (!won && near && long && gain > 0.015 * p.T && end - Date.now() > 1200) { const q = this.clone(p); q.genes.splice(k, 1, ...near); this.bold = true; let ok; try { ok = this.repair(q, 1.12 * p.T, k, 300) } finally { this.bold = false } if (ok) { const y = this.forgo(this.excess(q, 0.3), 0.5, () => {}).p; if (this.score(y) < this.score(p) - 1e-6) won = y } } return won }""")
    r("""const q = put(p, k, x, c); for (const y of W)""","""const q = put(p, k, x, c, w0); for (const y of W)""")
    r("""const [, x, c, W] = L.splice(b, 1)[0], k = p.genes.indexOf(x);""","""const [w0, x, c, W] = L.splice(b, 1)[0], k = p.genes.indexOf(x);""")
open(f,'w').write(s); print('ok',HV)
