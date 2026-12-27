#!/usr/bin/env python3
"""p59d.py <js folder>: tablets in the fights of middle-sized plans (harness): hours of Fishing in a skill without a goal of its own, done for the experience of its tablets, count as training of Summoning as well (serves)"""
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:120]); s=s.replace(a,b)
r("const A = p.snap[k][1].xp, B = p.snap[k + 1][1].xp, top = G[s]; if (!(top > 0) || !(B[s] > top + 1)) continue; let z = -1; for (let i = 0; i < this.nS; i++) if (i !== s && i !== this.HP && B[i] > A[i] + 1 && G[i] > B[i] + 1 && (z < 0 || i === this.SUM || z !== this.SUM && B[i] - A[i] > B[z] - A[z])) z = i; if (z < 0) continue",
  "const A = p.snap[k][1].xp, B = p.snap[k + 1][1].xp, top = G[s]; if (top > 0 && !(B[s] > top + 1)) continue; let z = -1; for (let i = 0; i < this.nS; i++) if (i !== s && i !== this.HP && B[i] > A[i] + 1 && G[i] > B[i] + 1 && (top > 0 || i === this.SUM) && (z < 0 || i === this.SUM || z !== this.SUM && B[i] - A[i] > B[z] - A[z])) z = i; if (z < 0) continue      // (a skill without a goal: Fishing to level 88 is there for its tablets)")
r("l = A[s] < top - 1 ? [{ ...x, u: ['xp', s, top + 1e-3] }, y] : [y]","l = top > 0 && A[s] < top - 1 ? [{ ...x, u: ['xp', s, top + 1e-3] }, y] : [y]")
r("const long = this.lengthy(p), some = q =>","const long = this.lengthy(p) || !!process.env.HLONG, some = q =>")
r("if (long) p = this.serves(p); if (!some(p)) return p","if (long || this.gXp[SM] > 0) p = this.serves(p); if (!some(p)) return p")
open(p,'w').write(s); print('p59d ok')
