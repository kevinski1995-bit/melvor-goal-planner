# p39t.py <js folder>: a little money is missing for material that comes back as goods (a running plan whose GP are a bit below what was expected): the purchase takes what the money is enough for and the rest follows, instead of a block for money of a minute or two in between
import sys
p=sys.argv[1]+'/planner.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("const back = v * need / (use * c), D = need / use, N = 8; if (!(back > 0.4) || !(D > 1500)) return false","const back = v * need / (use * c), D = need / use, N = 8, near = 0.965 * f / c, most = near > 0.6; if (!(back > 0.4) || !(D > (most ? 300 : 1500))) return false")
r("s = Math.max(low, 600 / D, 0.965 * f / c); if (!(s < 1 - 600 / D)) return false; const d = 0.985 * s * D; if (all < d + 300) return false","s = most ? near : Math.max(low, 600 / D, near); if (!most && !(s < 1 - 600 / D)) return false; const d = 0.985 * s * D, n = Math.floor(have + need * s); if (most && d >= all) { if (!(n > have + 1)) return false; g[k] = { ...x, n }; return true } if (all < d + (most ? 0 : 300)) return false      // most: only a little is missing (a running plan whose GP are a bit below what was expected), no block for money because of that")
r("g[k] = { ...x, n: Math.floor(have + need * s) }; g.splice(j, 0, e); return true","g[k] = { ...x, n }; g.splice(j, 0, e); return true")
open(p,'w').write(s)
