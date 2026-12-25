# p29h.py <js dir>: a purchase of many packs for which some Slayer coins are missing gets smaller instead of being dropped as a whole (31 packs gone for 14'192 coins: no bones for 60 h of fights, 34 h longer)
import sys
d = sys.argv[1] + '/'; f = d + 'planner.js'; s = open(f).read()
a = "&& this.now(st, what, amt) > 600)) { g.splice(k, 1); return k }"
assert s.count(a) == 1
s = s.replace(a, "&& this.now(st, what, amt) > 600)) { const x = g[k], w = ((this.shop.get(x.i) || [])[4] || []).find(y => y[0] === what), n = w ? Math.floor((x.n || 1) - Math.ceil(amt / w[1] - 1e-9) * (this.shop.get(x.i)[2] || 1) + 1e-9) : 0; if (n > st.items[x.i] + 0.5) g[k] = { ...x, n }; else g.splice(k, 1); return k }")
open(f, 'w').write(s)
