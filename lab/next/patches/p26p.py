# p26p.py <js dir with p26o>: how much material the last levels of a mastery need when the pool pays for the running action, too (only the amount that a repair asks for)
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
a="return this.matures(st, this.T.mskill[u[1]], u[1], r.per ? (r.per.find(z => z[0] === u[1]) || [0, 0])[1] : r.mxp, u[2]); case 'pool':"; assert s.count(a)==1
s=s.replace(a,"if (pay && this.mg.length && a.m === u[1] && !r.per) { const z = this.helped(st, a, r, u[2]); if (z >= 0) return z } "+a)
a="  /* seconds until the pool"; 
b="  sellTo(st, gp, part) {\n"; assert s.count(b)==1
s=s.replace(b,"""  /* Seconds until action a has its own mastery at x while the pool pays its levels, too, as far as spendPool would give it to this one; -1: the pool is kept for others */
  helped(st, a, r, x) {
    const s = a.skill, top = (Math.max(r.pcap || 1, this.brim[s]) - 0.95) * this.cap[s]; if (!(r.mxp > 0) || !(r.pool > 0) || !this.masteries(s)) return -1
    if (!this.scarce(st, s, top)) for (const z of this.order(st, s) || NONE_) { if (z.m === a.m) break; if (st.xp[s] < z.need) continue; const q = this.toNext(st, z.m, z.x); if (q > 0 && q <= top) return -1 }
    const N = this.T.nm[s], b = N / 10, h = this.level(st.xp[s]) >= 99 ? 0.5 : 0.25, more = Math.max(0, r.pool - h * r.mxp); let y = st.mxp[a.m], l = this.level(y), t = N, T = 0, P = this.above(st, s); for (const q of this.mOf[s]) { const z = st.mxp[q]; if (z > 0) t += this.level(z) - 1 }
    const f = this.unl[s][this.level(st.xp[s])] / (99 * N), c = r.mxp / (f * t + b * l); for (; y < x - 1e-6 && l < 99; l++, t++) {
      const v = c * (f * t + b * l), p = h * v + more, e = Math.min(x, this.X(l + 1) + 1e-6) - y; let d = (e - P) / (v + p); if (d <= 0) { P -= e; y += e; continue } if (P + p * d > top) d = Math.max(d, (e - top) / v); if (P + p * d < 0 || d * v > e) { d = e / v; P = Math.min(top, P + p * d) } else P = Math.max(0, Math.min(top, P + p * d) - (e - v * d)); T += d; y += e
    } return T
  }
"""+b)
open(D+'/planner.js','w').write(s)
