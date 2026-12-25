# p26h.py <js dir with p26g>: makeroom: only a block that really makes something can make more of it; the plan's own price
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
sub("while (p > k && !(g[p].k === 'do' && g[p].u[0] === 'have' && g[p].u[1] === i && !g[p].h)) p--; const q = p > k ? S[p + 1][1].items[i] - S[p][1].items[i] : 0; know.set(i, w = [q > 1e-6 ? (S[p + 1][0] - S[p][0]) / q : this.now(S[u][1], i, need) / need, p > k ? p : -1, u]) } return w",
    "while (p > k && !(g[p].k === 'do' && g[p].u[0] === 'have' && g[p].u[1] === i && !g[p].h && S[p + 1][0] - S[p][0] > 1 && S[p + 1][1].items[i] > S[p][1].items[i] + 1e-6)) p--; const own = this.costof(pl, i); know.set(i, w = [own < Infinity ? own : this.now(S[u][1], i, need) / need, p > k ? p : -1, u]) } return w")
open(D+'/planner.js','w').write(s)
