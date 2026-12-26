# p50b: purchases of slots are made smaller (slimmer) only where that can matter: not in a plan that stays behind the one it was made from even without them, not for seconds in a long plan, not for a list that was tried twice in vain. In the longest plans half of the time went there, and in 14 calls out of 14 it saved nothing
import sys
p=sys.argv[1]+'/planner.js'; s=open(p,encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("""  slim(pl, part = 0, parts = 1) {
    const g = pl.genes, N = g.length; if (!g.some(x => x.k === 'slots')) return -1; const R = this.room(pl)""","""  roomier(pl) {
    const g = pl.genes, N = g.length; if (!g.some(x => x.k === 'slots')) return []; const R = this.room(pl)""")
r("""    } close(); const l = parts > 1 ? out.filter(""","""    } close(); return out
  }
  /* is it worth while to try it? more: seconds that the purchases may take less anyway (repair) */
  slimly(pl, more) {
    const g = pl.genes, S = pl.snap, l = this.roomier(pl); this.slimid = ''; if (!l.length) return more > 60 || !!this.fresh_; let sum = 0, id = ''; const m = l[l.length - 1][0]; let r = 0, i = 0
    for (let k = 0; k < g.length; k++) { const x = g[k]; if (x.k === 'do' && x.u[0] === 'gp' && !(r > 0 && k > m)) { const t = S[k + 1][0] - S[k][0], f = this.funds(S[k + 1][1]) - this.funds(S[k][1]); if (t > 60 && f > 0) { r = t / f; for (; i < l.length && l[i][0] <= k; i++) sum += l[i][2] * r } } for (; r > 0 && i < l.length && l[i][0] <= k; i++) sum += l[i][2] * r }
    for (; i < l.length; i++) sum += l[i][2] * (r || Math.min(this.cg, 1)); for (const z of l) id += z[1] + ':' + z[2] + ' '; const R = pl.ref, all = Math.max(sum, more); this.slimid = id
    return !(R && pl.T - 1.2 * all - 60 > R.T) && !(all < 2e-5 * pl.T) && !((this.slimno.get(id) || 0) > 1)
  }
  slim(pl, part = 0, parts = 1) {
    const g = pl.genes, N = g.length, out = this.roomier(pl); const l = parts > 1 ? out.filter(""")
r("if (!(pl.T - extra - w > this.beat + 5400)) this.slimmer(pl, this.fresh_ || extra > 3600, w > 60) }","if (!(pl.T - extra - w > this.beat + 5400) && this.slimly(pl, extra + w)) { const T0 = pl.T, id = this.slimid; this.slimmer(pl, this.fresh_ || extra > 3600, w > 60); if (!(pl.T < T0 - 0.01)) { if (this.slimno.size > 2000) this.slimno.clear(); this.slimno.set(id, (this.slimno.get(id) || 0) + 1) } } }")
r("this.slims = true; this.leash = 14400;","this.slims = true; this.slimno = new Map(); this.slimid = ''; this.leash = 14400;")
open(p,'w',encoding='utf8').write(s); print('ok')
