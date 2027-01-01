# p89j.py (130): held() tells how much of what a block runs for is there. A block that gathers for a step for money (h) counts only what it brings anew, but held() gave the old stock with it: 15'000 Raw Fanfish in the bank, 13'277 new ones to fish, so nothing seemed to be left to do. Such blocks were never looked at by relay (other ways for a long block), stages, ownwares (tablets made of what the block brings) and paying
import sys, re
J = sys.argv[1].rstrip('/') + '/'
p = J + 'search.js'; s = open(p).read()
def rep(a, b, n=1):
    global s; assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
rep("held(st, u) { return u[0] === 'have' ? st.items[u[1]] :", "held(st, u, h = 0) { return u[0] === 'have' ? st.items[u[1]] - (h ? this.heldof(st, u[1]) : 0) :")
rep("a0 = this.held(p.snap[k][1], u); let b = p; tried.add(x)", "a0 = this.held(p.snap[k][1], u, x.h); let b = p; tried.add(x)")
rep("n = u[2] - this.held(s, u); if (!(rest > 60", "n = u[2] - this.held(s, u, x.h); if (!(rest > 60")
rep("a = this.held(s0, u); let was = 0;", "a = this.held(s0, u, x.h); let was = 0;")
rep("h = this.held(s, u) - a; if (t - t0 < 1)", "h = this.held(s, u, x.h) - a; if (t - t0 < 1)")
rep("n = u[2] - this.held(s, u); if (!(n > 1e-6)) break;", "n = u[2] - this.held(s, u, x.h); if (!(n > 1e-6)) break;")
rep("!(this.held(q.snap[q.genes.length][1], u) < u[2] - 1e-6)", "!(this.held(q.snap[q.genes.length][1], u, x.h) < u[2] - 1e-6)")
rep("const a0 = this.held(st, u), r0 = this.rec(", "const a0 = this.held(st, u, x.h), r0 = this.rec(")
rep("a0 = u[0] === 'sec' ? 0 : this.held(st, u); if (!(v > 0.5)", "a0 = u[0] === 'sec' ? 0 : this.held(st, u, x.h); if (!(v > 0.5)")
assert len(re.findall(r'this\.held\(', s)) == 8, len(re.findall(r'this\.held\(', s))
open(p, 'w').write(s); print('ok')
