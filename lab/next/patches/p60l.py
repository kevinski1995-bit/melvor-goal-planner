#!/usr/bin/env python3
"""p60l.py <js dir>: jointly: many items wanted at once, the mix of actions that brings all of them in the least time (a linear program over the sources, solved in a few milliseconds). Priced one by one every seed has its own quickest fight, 839 h one after the other for kko's 28 goals; together one thief brings nearly all of them (291 h), one fight the rest"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("""  /* Several actions that train the same skill, or earn money with it.""","""  /* Several things at once: the mix of actions that brings all of them in the least time. One action often gives many of them (Bob the Farmer every seed), while each for itself has another quickest way. A linear program: seconds for every action, enough of every item, the least in all; what has to be opened first
     counts by how long the action is used. want: [item, how many there should be]; the result: blocks for a plan, the longest first, each until the thing is there that it is needed for. null: something has no source, or a single action is all there is */
  jointly(st, want) {
    want = want.filter(([i, n]) => st.items[i] < n - 1e-6); const m = want.length, by = new Map(); if (m < 2) return null
    for (let r = 0; r < m; r++) { let any = false; for (const z of this.src(st, 'item', want[r][0]) || []) { if (!(z[1] < 1e9)) continue; const k = (z[0].key || z[0].name) + '|' + (z[3] || 0); let c = by.get(k); if (!c) { const fix = this.ulock(st, z[2]); by.set(k, c = { z, rate: new Float64Array(m), fix: fix < 1e7 ? fix : 1e7 }) } c.rate[r] = Math.max(c.rate[r], 1 / z[1]); any = true } if (!any) return null }
    const C = [...by.values()], n = C.length, need = want.map(([i, q]) => q - st.items[i])
    const solve = cost => {      // the prices of the items (dual) with the simplex method: need * price as high as possible, no action worth more than its time. The time of the actions stands in the last row at the end
      const A = C.map((c, r) => { const v = new Float64Array(m + 1); v.set(c.rate); v[m] = cost[r]; return v }), z = new Float64Array(m + 1), col = need.map((_, j) => -1 - j), row = C.map((_, r) => r); need.forEach((q, j) => { z[j] = -q })
      for (let t = 0; t < 40 * m; t++) {
        let q = -1, b = -1e-9, p = -1, w = Infinity; for (let j = 0; j < m; j++) if (z[j] < b) { b = z[j]; q = j } if (q < 0) break; for (let r = 0; r < n; r++) if (A[r][q] > 1e-15 && A[r][m] / A[r][q] < w) { w = A[r][m] / A[r][q]; p = r } if (p < 0) return null
        const o = A[p], v = o[q]; for (let j = 0; j <= m; j++) o[j] /= v; o[q] = 1 / v; const less = y => { const f = y[q]; if (!f) return; for (let j = 0; j <= m; j++) if (j !== q) y[j] -= f * o[j]; y[q] = -f / v }; for (let r = 0; r < n; r++) if (r !== p) less(A[r]); less(z); const h = col[q]; col[q] = row[p]; row[p] = h
      } const x = new Float64Array(n); col.forEach((c, j) => { if (c >= 0) x[c] = Math.max(0, z[j]) }); return x
    }
    let x = solve(C.map(() => 1)); for (let t = 0; x && t < 5; t++) { const T = Math.max(1, x.reduce((a, b) => a + b, 0)); x = solve(C.map((c, r) => 1 + c.fix / Math.max(x[r], (t < 2 ? 0.3 : 0.02) * T))) } if (!x) return null
    const got = new Float64Array(m), out = []; for (const r of [...x.keys()].filter(r => x[r] > 1).sort((a, b) => x[b] - x[a])) {
      const c = C[r]; let q = -1, w = 0; for (let j = 0; j < m; j++) { const y = x[r] * c.rate[j]; if (!(y > 0)) continue; let all = 0; for (let k = 0; k < n; k++) all += x[k] * C[k].rate[j]; if (all < 1.02 * need[j] && y / need[j] > w) { w = y / need[j]; q = j } got[j] += y } if (q < 0) continue; out.push(this.do(c.z, ['have', want[q][0], got[q] > 0.98 * need[q] ? want[q][1] : st.items[want[q][0]] + got[q]])) }
    return out.length ? out : null
  }
  /* Several actions that train the same skill, or earn money with it.""")
open(f,'w').write(s); print('p60l ok')
