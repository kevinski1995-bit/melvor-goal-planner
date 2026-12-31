import sys
D=sys.argv[1]
p=D+'/planner.js'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
# the ten slots more than needed: near the end of a plan only as many of them as cost at most a tenth of what is left of it
r("if (ask <= from) continue; let n = ask + this.cushion; if (j >= 0 && (ok.has(j) || b >= n || b >= ask &&",
  "if (ask <= from) continue; const c = this.pillow(pl, k, ask); let n = ask + c; if (j >= 0 && (ok.has(j) || b >= (c < this.cushion ? ask + 0.7 * c : n) || b >= ask &&")
r("if (a > b0 && !need) need = a + this.cushion; if (a > top) top = a; if (this.slotsBy)","if (a > b0 && !need) need = a + this.pillow(pl, k, a); if (a > top) top = a; if (this.slotsBy)")
a="  /* The last purchase of a plan: does it take less time to earn `one` more for the purchase in block j than `two` for another one in block k"
r(a,"""  /* How many slots more than the m that block k needs a purchase takes: ten (this.cushion), but near the end of a plan no more than what costs a tenth of the time that is left. One slot was missing 33 hours before the end, and eleven were bought for nine hours */
  pillow(pl, k, m) {
    const c = this.cushion, S = pl.snap, g = pl.genes, p = this.slotp, left = S[S.length - 1][0] - S[k][0]; if (!(c > 0) || !(left < 360000) || !(m + c < p.length)) return c; let w = 0
    for (let d = 0; d < g.length && !w; d++) for (const i of [k - d, k + d]) if (i >= 0 && i < g.length && S[i + 1] && g[i].k === 'do' && g[i].u[0] === 'gp') { const t = S[i + 1][0] - S[i][0], f = this.funds(S[i + 1][1]) - this.funds(S[i][1]); if (t > 60 && f > 0) { w = f / t; break } }
    w ||= this.wage(); let n = c; if (w > 0) while (n > 0 && p[m + n] - p[m] > 0.1 * left * w) n--; return n
  }
"""+a)
open(p,'w').write(s)
