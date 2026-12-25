# p26k.py <js dir with p26j>: makeroom: a new block that makes something once more is the one the plan itself uses for it, else the best source that is no fight (the estimates for fights are far off), at its own price
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
sub("const own = this.costof(pl, i); know.set(i, w = [own < Infinity ? own : this.now(S[u][1], i, need) / need, p > k ? p : -1, u]) } return w",
    """let own = this.costof(pl, i), how = null
        if (p <= k) { const B = pl.from && pl.from.snap.length > pl.from.genes.length ? pl.from : pl; if (B !== pl && !(own < Infinity)) own = this.costof(B, i); const l = own < Infinity && (this.costof(B, i), B.cost_.by.get(i)); if (l) { let t = Infinity; for (const n of l) { const r = (B.snap[n + 1][0] - B.snap[n][0]) / (B.snap[n + 1][1].items[i] - B.snap[n][1].items[i]); if (r < t && B.genes[n].a !== 'AGI' && !B.genes[n].h) { t = r; how = B.genes[n] } } }
          if (!how) { own = Infinity; const st = S[u][1]; for (const z of this.ready(st, this.src(st, 'item', i))) if (z[0].kind !== 'combat' && z[0].key !== 'AGI' && z[2].every(q => this.has(st, q)) && z[1] < own) { own = z[1]; how = this.do(z, ['have', i, 1]) } } }
        else if (!(own < Infinity)) own = (S[p + 1][0] - S[p][0]) / (S[p + 1][1].items[i] - S[p][1].items[i]); know.set(i, w = [own, p > k ? p : -1, u, how]) } return w""")
sub("const [, p, u] = know.get(i), q = need * 1.02 + 0.01;", "const [, p, u, how] = know.get(i), q = need * 1.02 + 0.01;")
sub("else { const st = S[u][1], a = this.choose(st, this.src(st, 'item', i), q); if (!a) continue; ins.push([u, this.do(a, ['have', i, st.items[i] + q])]) }", "else if (how) ins.push([u, { ...how, u: ['have', i, S[u][1].items[i] + q] }]); else continue;")
open(D+'/planner.js','w').write(s)
