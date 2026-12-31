"""p83p (on js83s): the plots at Farming 75 and 85 open earlier than the plan took it: it let only the plots of now grow until then (138.6 and 328.8 h instead of 157.8 and 431.2 h from Farming 64; by the crops of a plan for Herblore 99 it is 119.5 and 307.1 h), and a herb with mastery 99 grows a tenth quicker"""
import sys
D=sys.argv[1].rstrip('/')+'/'; p=D+'core.js'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
rep("const X = this.T.xpt, at = new Map(), N = (F.free || []).length, h = l.map(","const X = this.T.xpt, at = new Map(), N0 = (F.free || []).length, h = l.map(")
rep("rate = +F.rate || 0; let xp = Math.max(F.xp || 0, X[F.level - 1] || 0), t = 0, L = F.level","rate = +F.rate || 0; let xp = Math.max(F.xp || 0, X[F.level - 1] || 0), t = 0, L = F.level, N = N0")
rep("const s = b ? b.s : 7200;","const s = b ? b.s * (b.m >= X[98] && !b.at99 ? 0.9 : 1) : 7200;")
rep("m: g.mxp || 0 })), rate","m: g.mxp || 0, at99: (g.mxp || 0) >= X[98] })), rate")
rep("while (L < 99 && xp >= X[L]) at.set(++L, 1.1 * t)\n","while (L < 99 && xp >= X[L]) at.set(++L, 1.1 * t); if (N0) N = N0 + (F.more || []).filter(z => z[0] > F.level && z[0] <= L).length      // (the plots that open on the way grow as well)\n")
open(p,'w').write(s); print('ok core')
