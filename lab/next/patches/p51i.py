# p51i: the last purchase of slots: a few more kinds late in the plan make the purchase before larger, when that takes less time than a new one with a cushion of its own that nobody uses any more
import sys
d=sys.argv[1]; f=d+'/planner.js'; s=open(f).read()
a="let top = ask; for (let i = k + 1; i < N && g[i].k !== 'slots'; i++) if (R[i] > 0) { const [t2, s2] = pl.snap[i]; top = Math.max(top, this.crowd(R[i] - this.slots(s2) + s2.bank, from, t2, g[i])) }\n        if (top - from <= 4) {"
assert s.count(a)==1
b="let top = ask, i = k + 1; for (; i < N && g[i].k !== 'slots'; i++) if (R[i] > 0) { const [t2, s2] = pl.snap[i]; top = Math.max(top, this.crowd(R[i] - this.slots(s2) + s2.bank, from, t2, g[i])) }\n        if (top - from <= 4 || i >= N && top < n && this.wider(pl, out.length && out[out.length - 1][2] === -1 && out[out.length - 1][1] === from ? out[out.length - 1][0] : prev, k, p[top] - p[from], p[n] - p[from])) {"
s=s.replace(a,b)
c="  /* A plan that was only changed a little lacks a place in the bank somewhere:"
assert s.count(c)==1
s=s.replace(c,"""  /* The last purchase of a plan: does it take less time to earn `one` more for the purchase in block j than `two` for another one in block k (with a cushion that nothing uses any more)? By the blocks for money next to them */
  wider(pl, j, k, one, two) {
    if (j < 0) return false; const g = pl.genes, S = pl.snap, rate = h => { for (let d = 0; d < g.length; d++) for (const i of [h - d, h + d]) if (i >= 0 && i < g.length && g[i].k === 'do' && g[i].u[0] === 'gp') { const t = S[i + 1][0] - S[i][0], f = this.funds(S[i + 1][1]) - this.funds(S[i][1]); if (t > 60 && f > 0) return f / t } return 0 }
    const a = rate(j), b = rate(k); return a > 0 && b > 0 && one / a < 0.9 * two / b
  }
"""+c); open(f,'w').write(s)
