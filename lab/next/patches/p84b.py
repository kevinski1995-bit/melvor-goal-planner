# p84b: the same for every choice that needs a lot at once (scaled, bulk): what a recipe makes gets more with its mastery, and what it takes gets less, so 30'000 runes cost a fraction of 30'000 times the first one. Before, only the way to an input that was still closed counted once
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
s = rd('search.js'); p = rd('planner.js')
a = s.index("  /* Action a from state st on until f"); b = s.index("  /* seconds for each of n pieces of item i, wanted at once from state st on"); fn = s[a:b]; assert fn.count('\n  learns(') == 1 and len(fn) < 1700, len(fn)
s = s[:a] + s[b:]; wr('search.js', s)
def r(x, y, n=1):
    global p
    assert p.count(x) == n, (p.count(x), x[:90]); p = p.replace(x, y)
r("  /* What source z costs more (or less) than its price says when amt is wanted at once:", fn + "  /* What source z costs more (or less) than its price says when amt is wanted at once:")
r("""const r = this.rec(st, a, z[3] || 0, NOGEAR), q = f(a, r); if (!(q > 0)) return 0; let t = 0
    for (const n of r.neg) {""", """const r = this.rec(st, a, z[3] || 0, NOGEAR), q = f(a, r); if (!(q > 0)) return 0; let t = 0
    if (a.kind === 'artisan' && a.m >= 0 && amt / q > 900) {      // (long enough to learn something)
      const l = this.learns(st, a, z[3] || 0, r => f(a, r), amt); if (l) { t = l.t - amt / q; for (const n of r.neg) if (n !== r.fd) { const i = r.it[n], u = -r.iq[n] / q * amt * this.each_(i); if (u < 1e14) t -= u; else l.use.delete(i) } for (const [i, m] of l.use) t += this.bulk(st, i, m, d); return t }
    }
    for (const n of r.neg) {""")
wr('planner.js', p)
