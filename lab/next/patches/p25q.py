# p25q.py <js dir with p25p>: makeroom looks at all blocks that lack a place at once
import sys,re
D=sys.argv[1]
s=open(D+'/planner.js').read()
a=s.index('  makeroom(pl) {\n'); b=s.index('  /* purchases of slots that are larger than what is asked for until the next one become smaller,')
s=s[:a]+'''  makeroom(pl) {
    const g = pl.genes, N = g.length, S = pl.snap; if (this.loot === Infinity || !(S.length > N)) return -1; this.room(pl); const raw = this.raw_, A = pl.kinds, last = this.usedAt_, low = this.floor_.map(x => x), old = this.start_.old || this.start_.items, K = [], over = k => raw[k] - this.give - this.slots(S[k][1]); for (let k = N - 1; k >= 0; k--) {
      this.lower(pl, k, A, low); if (g[k].k !== 'do' || !(over(k) > 1e-6)) continue; const x = S[k][1].items, y = S[k + 1][1].items, l = []
      for (let z = 0; z < A.length; z++) { const i = A[z], h = Math.max(x[i], y[i]), need = h - low[z]; if (!(need > 1e-9) || this.place[i] >= 0 || last[i] > N || last[i] < k || old[i] > 1e-9 || (this.redone?.get(i) || 0) > 1 || this.stays(i, h)) continue; l.push([i, need, Math.min(1, h)]) } K.push([k, over(k), l])
    }
    const made = new Map(), know = new Map(), way = (i, k, need) => {      // [seconds, block that makes it or -1, block that leaves the least of it]
      let w = know.get(i); if (!w) { let m = k + 1; for (let j = k + 1; j <= N; j++) if (S[j][1].items[i] < S[m][1].items[i] - 1e-9) m = j; const u = m - 1; let p = u - 1; while (p > k && !(g[p].k === 'do' && g[p].u[0] === 'have' && g[p].u[1] === i && !g[p].h)) p--; const q = p > k ? S[p + 1][1].items[i] - S[p][1].items[i] : 0; know.set(i, w = [q > 1e-6 ? (S[p + 1][0] - S[p][0]) / q : this.now(S[u][1], i, need) / need, p > k ? p : -1, u]) } return w
    }
    for (const [k, more, l] of K.reverse()) {
      let lack = more; for (const [i, need, q] of l) if (made.has(i)) { lack -= q; made.set(i, Math.max(made.get(i), need)) } if (!(lack > 1e-6)) continue; const c = []; for (const [i, need, q] of l) { if (made.has(i)) continue; const [w, , u] = way(i, k, need); if (w * need < 900 && u > k && S[u][0] - S[k][0] > 3600) c.push([w * need / q, i, need, q]) }
      if (!(c.reduce((t, z) => t + z[3], 0) > lack - 1e-6)) continue; c.sort((a, b) => a[0] - b[0]); for (const [, i, need, q] of c) { if (!(lack > 1e-6)) break; made.set(i, need); lack -= q }
    }
    let from = N; const ins = []; for (const [i, need] of made) {
      const [, p, u] = know.get(i), q = need * 1.02 + 0.01; if (p >= 0) { g[p] = { ...g[p], u: ['have', i, Math.max(g[p].u[2], S[p + 1][1].items[i]) + q] }; from = Math.min(from, p) } else { const st = S[u][1], a = this.choose(st, this.src(st, 'item', i), q); if (!a) continue; ins.push([u, this.do(a, ['have', i, st.items[i] + q])]) } if (this.redone) this.redone.set(i, (this.redone.get(i) || 0) + 1)
    } for (const [u, b] of ins.sort((a, b) => b[0] - a[0])) { g.splice(u, 0, b); from = Math.min(from, u) } return from < N ? from : -1
  }
'''+s[b:]
x="(this.cleared_ = (this.cleared_ || 0) + 1) <= 8"; assert s.count(x)==1; s=s.replace(x,"(this.cleared_ = (this.cleared_ || 0) + 1) <= 5")
open(D+'/planner.js','w').write(s)
