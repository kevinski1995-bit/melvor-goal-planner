# p30c.py <js dir>: quest tries the pieces that promise most at other times, too: one repair is a matter of luck (10 h more or less in a plan of 6'000 h)
import sys
F = sys.argv[1] + '/search.js'; s = open(F).read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:120]); s = s.replace(a, b)
rep("const S = this.quest_ ||= { run: null, done: new Map(), stat:", "const S = this.quest_ ||= { run: null, done: new Map(), at: new Map(), stat:")
rep("&& (S.done.get(o.id) || 0) < 2).sort((x, y) => y.all - x.all).slice(0, 150)", "&& (S.done.get(o.id) || 0) < (o.all > 2e-3 * p.T ? 5 : 2)).sort((x, y) => y.all - x.all).slice(0, 150)")
rep("if (!(save > Math.max(200, 5e-5 * p.T)) || o.best && save <= o.best[0]) continue;", "if (!(save > Math.max(200, 5e-5 * p.T)) || o.best && save <= o.best[0] || S.at.get(o.id)?.some(f => Math.abs(f - p.snap[k][0] / p.T) < 0.02)) continue;")
rep("S.stat.tried++; S.done.set(o.id, (S.done.get(o.id) || 0) + 1); const q", "S.stat.tried++; S.done.set(o.id, (S.done.get(o.id) || 0) + 1); if (!S.at.has(o.id)) S.at.set(o.id, []); S.at.get(o.id).push(p.snap[k][0] / p.T); const q")
rep("S.stat.ok++; S.done.delete(o.id) } yield", "S.stat.ok++; S.done.delete(o.id); S.at.delete(o.id) } yield")
rep("const f of [0.012, 0.03, 0.055, 0.085, 0.12, 0.16, 0.21, 0.27, 0.34, 0.42, 0.52, 0.64, 0.78]", "const f of [0.012, 0.03, 0.055, 0.085, 0.12, 0.16, 0.21, 0.27, 0.31, 0.35, 0.39, 0.43, 0.52, 0.64, 0.78]")
open(F, 'w').write(s)
