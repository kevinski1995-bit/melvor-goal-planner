import sys
D=sys.argv[1]
p=D+'/planner.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# Denkfehler 83, second part: the few slots that are missing are bought at once where they cost less than a two hundredth of the time that is left. Before that the plan got rid of small things five times to make them again later, each of them filled the bank at another place, and in the end eleven slots were bought all the same
r("""    const c = this.cushion, S = pl.snap, g = pl.genes, p = this.slotp, left = S[S.length - 1][0] - S[k][0]; if (!(c > 0) || part === 0.1 && !(left < 360000) || !(m + c < p.length)) return c; let w = 0
    for (let d = 0; d < g.length && !w; d++) for (const i of [k - d, k + d]) if (i >= 0 && i < g.length && S[i + 1] && g[i].k === 'do' && g[i].u[0] === 'gp') { const t = S[i + 1][0] - S[i][0], f = this.funds(S[i + 1][1]) - this.funds(S[i][1]); if (t > 60 && f > 0) { w = f / t; break } }
    w ||= this.wage(); let n = c;""","""    const c = this.cushion, S = pl.snap, p = this.slotp, left = S[S.length - 1][0] - S[k][0]; if (!(c > 0) || part === 0.1 && !(left < 360000) || !(m + c < p.length)) return c; const w = this.earning(pl, k); let n = c;""")
r("""  pillow(pl, k, m, part = 0.1) {""","""  /* GP per second of the block for money that is nearest to block k (none: of the best way from the start) */
  earning(pl, k) {
    const g = pl.genes, S = pl.snap; for (let d = 0; d < g.length; d++) for (const i of [k - d, k + d]) if (i >= 0 && i < g.length && S[i + 1] && g[i].k === 'do' && g[i].u[0] === 'gp') { const t = S[i + 1][0] - S[i][0], f = this.funds(S[i + 1][1]) - this.funds(S[i][1]); if (t > 60 && f > 0) return f / t }
    return this.wage()
  }
  /* are the slots of this list ([[block, slots, ..], ..], see fits) only the few that a plan made over lacks, and cheap? */
  petty(pl, l) { const S = pl.snap, p = this.slotp, end = S[S.length - 1][0]; return this.close && l.length > 0 && l.every(e => e[5] && p[e[1]] - p[S[e[0]][1].bank] <= 0.005 * (end - S[e[0]][0]) * this.earning(pl, e[0])) }
  pillow(pl, k, m, part = 0.1) {""")
r("""n = top + this.pillow(pl, k, top, 0.005); fine = true""","""n = top + this.pillow(pl, k, top, 0.002); fine = true""")
r("""      case 'bank': { if (this.close && (this.cleared_ = (this.cleared_ || 0) + 1) <= 5) { const q = this.makeroom(pl); if (q >= 0) return q } if (this.close && (this.nibbled_ = (this.nibbled_ || 0) + 1) <= 8) {""",
"""      case 'bank': { const few = this.petty(pl, z.list); if (this.close && !few && (this.cleared_ = (this.cleared_ || 0) + 1) <= 5) { const q = this.makeroom(pl); if (q >= 0) return q } if (this.close && !few && (this.nibbled_ = (this.nibbled_ || 0) + 1) <= 8) {""")
open(p,'w').write(s)
