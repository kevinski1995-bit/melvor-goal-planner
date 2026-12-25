# p25o.py <js dir with p25n>: a few things from long before that are used now must not ask for a slot all the time in between: they are made again where they are used
import sys
D=sys.argv[1]
def edit(f,l):
    s=open(D+'/'+f).read()
    for a,b,n in l:
        assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(D+'/'+f,'w').write(s)
edit('planner.js',[
("  /* purchases of slots that are larger than what is asked for until the next one become smaller,",
"""  /* A plan that was only changed a little lacks a place in the bank somewhere: what lies there and is only used much later, and takes a few minutes to make, is made once more right before that. Else a slot would be bought hours or
     weeks earlier for it, and everything behind comes out different. Returns the first block that is different, -1: there is nothing like that */
  makeroom(pl) {
    const g = pl.genes, N = g.length, S = pl.snap; if (this.loot === Infinity || !(S.length > N)) return -1; this.room(pl); const raw = this.raw_, A = pl.kinds, last = this.usedAt_, low = this.floor_.map(x => x); let k = 0; while (k < N && !(g[k].k === 'do' && raw[k] - this.give > this.slots(S[k][1]) + 1e-6)) k++; if (k >= N) return -1
    let lack = raw[k] - this.give - this.slots(S[k][1]); for (let j = N - 1; j >= k; j--) this.lower(pl, j, A, low); const x = S[k][1].items, y = S[k + 1][1].items, c = []
    for (let z = 0; z < A.length; z++) {
      const i = A[z], h = Math.max(x[i], y[i]), need = h - low[z]; if (this.place[i] >= 0 || last[i] > N || last[i] < k || !(need > 1e-9) || this.stays(i, h) || (this.start_.old || this.start_.items)[i] > 1e-9) continue; let m = k + 1; for (let j = k + 1; j <= N; j++) if (S[j][1].items[i] < S[m][1].items[i] - 1e-9) m = j; const u = m - 1; if (!(u > k) || S[u][0] - S[k][0] < 3600) continue      // block u leaves the least
      let p = u - 1; while (p > k && !(g[p].k === 'do' && g[p].u[0] === 'have' && g[p].u[1] === i && !g[p].h)) p--; const made = p > k ? S[p + 1][1].items[i] - S[p][1].items[i] : 0, w = made > 1e-6 ? need * (S[p + 1][0] - S[p][0]) / made : this.now(S[u][1], i, need); if (w < 900) c.push([w / Math.min(1, h), i, p > k ? p : -1, u, need * 1.02 + 0.01, Math.min(1, h)])
    }
    if (!(c.reduce((t, z) => t + z[5], 0) > lack - 1e-6)) return -1; c.sort((a, b) => a[0] - b[0]); const ins = []; let from = N; for (const [, i, p, u, q, n] of c) {
      if (!(lack > 1e-6)) break; if (p >= 0) { g[p] = { ...g[p], u: ['have', i, Math.max(g[p].u[2], S[p + 1][1].items[i]) + q] }; from = Math.min(from, p) } else { const st = S[u][1], a = this.choose(st, this.src(st, 'item', i), q); if (!a) continue; ins.push([u, this.do(a, ['have', i, st.items[i] + q])]) } lack -= n
    } for (const [u, b] of ins.sort((a, b) => b[0] - a[0])) { g.splice(u, 0, b); from = Math.min(from, u) } return lack > 1e-6 || from === N ? (from < N ? from : -1) : from
  }
  /* purchases of slots that are larger than what is asked for until the next one become smaller,""",1),
("      case 'bank': { this.again_++;","      case 'bank': { if (this.close && (this.cleared_ = (this.cleared_ || 0) + 1) <= 8) { const q = this.makeroom(pl); if (q >= 0) return q } this.again_++;",1),
("this.lifts_ = this.close ? new Map() : null;","this.lifts_ = this.close ? new Map() : null; const cleared = this.cleared_; this.cleared_ = 0;",1),
("this.lifts_ = lifts;","this.lifts_ = lifts; this.cleared_ = cleared;",1),
])
