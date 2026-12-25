# p29o.py <js dir>: helped() took a level for paid that ends above the block's own target: the pool pays whole levels only, so such a block asked for a millionth of a piece again and again
import sys
F = sys.argv[1] + '/planner.js'; s = open(F).read()
a = "for (; y < x - 1e-6 && l < 99; l++, t++) {\n      const v = c * (f * t + b * l), p = h * v + more, e = Math.min(x, this.X(l + 1) + 1e-6) - y; let d = (e - P) / (v + p); if (d <= 0) { P -= e; y += e; continue } if (P + p * d > top) d = Math.max(d, (e - top) / v); if (P + p * d < 0 || d * v > e) { d = e / v; P = Math.min(top, P + p * d) } else P = Math.max(0, Math.min(top, P + p * d) - (e - v * d)); T += d; y += e\n    } return T"
b = "for (; y < x - 1e-6 && l < 99; l++, t++) {      // (a level that ends above x is paid as a whole or not at all: e = what is left of it, o = what is left up to x)\n      const v = c * (f * t + b * l), p = h * v + more, e = this.toNext(st, a.m, this.xpt[98], y), o = Math.min(e, x - y); let d = (e - P) / (v + p); if (d <= 0) { P -= e; y += e; continue } if (P + p * d > top) d = Math.max(d, (e - top) / v); if (P + p * d < 0 || d * v > o) { d = o / v; P = Math.min(top, P + p * d); y += o } else { P = Math.max(0, Math.min(top, P + p * d) - (e - v * d)); y += e } T += d\n    } return T"
assert s.count(a) == 1; s = s.replace(a, b)
a = "  toNext(st, m, x = this.xpt[98]) { const y = st.mxp[m]; return"
b = "  toNext(st, m, x = this.xpt[98], y = st.mxp[m]) { return"
assert s.count(a) == 1; s = s.replace(a, b)
open(F, 'w').write(s)
