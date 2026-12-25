# p29k.py <js dir>: prayer points that a changed plan lacks come from the kind of bones that really brings them soonest here (fairly), not by the prices of the start
import sys
d = sys.argv[1] + '/'; f = d + 'planner.js'; s = open(f).read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:60], s.count(a)); s = s.replace(a, b)
rep("const i = this.pickLong(b)[1]; throw spare(i, Math.max(1, r.pp * rest / this.bonePt[i] * 1.02)) }", "const i = this.pickLong(b)[1], e = spare(i, Math.max(1, r.pp * rest / this.bonePt[i] * 1.02)); e.pts = r.pp * rest * 1.02; throw e }")
rep("        e.raw = e.amt; if (e.kind === 'gp') this.headed(pl, e);", "        if (e.pts && this.told_(pl)) this.marrow(pl, e); e.raw = e.amt; if (e.kind === 'gp') this.headed(pl, e);")
rep("  /* seconds for n pieces of item i now; a changed plan also knows what they took in the plan it was made from */", "  /* prayer points are missing (e.pts): the kind of bones that brings them soonest at this place of a changed plan */\n  marrow(pl, e) {\n    const st = pl.snap[e.k][1]; let best = null; for (const [i, h] of this.T.bonepts) { if (!(this.unit(i) < 1e16)) continue; const n = Math.max(1, e.pts / h), c = this.fairly(pl, st, i, n); if (!best || c < best[0]) best = [c, i, n] } if (best && best[0] < 1e12) { e.what = best[1]; e.amt = best[2] }\n  }\n  /* seconds for n pieces of item i now; a changed plan also knows what they took in the plan it was made from */")
open(f, 'w').write(s)
