# p39c: a beginning that is far behind the others once it is made to fit (15 %) gets no first moment and no turn, and one that is 40 % behind after the quick fit, or not more than 10 %, is not made to fit a second time (3 s for 0 to 2 %)
import sys
f = sys.argv[1] + '/search.js'; s = open(f).read()
def r(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:90]); s = s.replace(a, b)
r("let top = Infinity, sum = 0; for (let n = lists.length; ; n = Math.ceil(n / 2)) { sum += n; if (n < 2) break } const each = secs / sum, tell =", "let top = Infinity, sum = 0, made = Infinity; for (let n = lists.length; ; n = Math.ceil(n / 2)) { sum += n; if (n < 2) break } const each = secs / sum, tell =")
r("try { z.p = this.fitted(this.stale(g, this.start_), l.length ? 3 * Math.min(...l.map(z => z.p.T)) : Infinity, 400, l.length ? null : tell) } finally { this.due = 0 } if (!z.p) continue", "this.par = l.length ? made : 0; try { z.p = this.fitted(this.stale(g, this.start_), l.length ? 3 * Math.min(...l.map(z => z.p.T)) : Infinity, 400, l.length ? null : tell) } finally { this.due = this.par = 0 } if (!z.p) continue")
r("if (!l.length) tell(z.p); l.push(z); on(z,", "if (!l.length) tell(z.p); l.push(z); if (z.p.T > 1.15 * made) { z.off = true; z.t = 2; z.s = this.score(z.p); continue } made = Math.min(made, z.p.T)      // (so far behind it does not catch up)\n      on(z,")
r("for (let r = l.slice(); r.length > 1;) {", "for (let r = l.filter(z => !z.off); r.length > 1;) {")
r("return ok ? a : null\n    if (ok && soon) soon(a);", "return ok ? a : null\n    if (ok && this.par && (a.T > 1.4 * this.par || a.T < 1.1 * this.par)) return a; if (ok && soon) soon(a);")
open(f, 'w').write(s)
