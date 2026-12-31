# test copy of a dist folder: a log line for each piece of work after the first plan (stage, seconds, plan before and after)
import sys, shutil, os
a, b = sys.argv[1], sys.argv[2]
assert not os.path.exists(b); shutil.copytree(a, b)
p = b + '/worker.js'; s = open(p).read()
def rep(x, y, n=1):
    global s
    assert s.count(x) == n, (s.count(x), x[:80]); s = s.replace(x, y)
s = "const ST_ = { t: Date.now(), o: Date.now() }, ST = (n, a, b) => { const t = Date.now(); console.log('ST', ((t - ST_.o) / 1000).toFixed(1), n, ((t - ST_.t) / 1000).toFixed(1), a ? (a.T / 3600).toFixed(2) : '-', '->', b ? (b.T / 3600).toFixed(2) : '-'); ST_.t = Date.now() };\n" + s
rep("try { take(fit(begun, 0, 0, Infinity, 1)) } finally { P.slims = slims } half = !!best }", "try { ST_.t = Date.now(); take(fit(begun, 0, 0, Infinity, 1)); ST('bare', null, best) } finally { P.slims = slims } half = !!best }")
rep("const q = P.plan(P.clean(best)); if (P.repair(q, Infinity, 0, 50) && P.score(q) <= P.score(best)) best = q }", "ST_.t = Date.now(); const q = P.plan(P.clean(best)), b0 = best; if (P.repair(q, Infinity, 0, 50) && P.score(q) <= P.score(best)) best = q; ST('clean', b0, best) }")
rep("if (long) { best = P.shed(best, 10); post('better'); await pause(); best = P.excess(best, 4); await pause() }", "if (long) { let b0 = best; ST_.t = Date.now(); best = P.shed(best, 10); ST('shed', b0, best); post('better'); await pause(); b0 = best; ST_.t = Date.now(); best = P.excess(best, 4); ST('excess', b0, best); await pause() }")
rep("if (m.mates > 1 && begun) join(); const was = best;", "if (m.mates > 1 && begun) join(); const was = best; ST_.t = Date.now(); try {")
rep("else blend(g, 0, g === full && !!begun && begun.part); if (best !== was)", "else blend(g, 0, g === full && !!begun && begun.part); } finally { ST(g && g.beside ? 'beside' : g === full ? 'full' : 'mix' + list.indexOf(g), was, best) } if (best !== was)")
rep("grind(best, secs, more = {}, log = 0) {", "grind(best, secs, more = {}, log = 1) {")
rep("if (log && gain) console.log('  ', m,", "if (log && (gain || u > 2)) console.log('GR', ((Date.now() - ST_.o) / 1000).toFixed(0), m,")
open(p, 'w').write(s)
