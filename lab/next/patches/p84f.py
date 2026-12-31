# p84f: Denkfehler 41 (31.12.): when herbs for a brew are missing, `scraps` looks for another recipe that lives on what lies around. It took the very same potion of another tier, with the herbs that had just been fetched for that brew,
#       and without the Bear tablets that the brew uses: "Herblore 99 + Summoning 99" cut after 63 h got 54 h longer (389 instead of 335 h). Now: never the same potion, and never a recipe that uses the very thing that is missing
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
s = rd('planner.js')
def r(x, y, n=1):
    global s
    assert s.count(x) == n, (s.count(x), x[:90]); s = s.replace(x, y)
r("if (a === own || a.kind === 'combat' || a.kind === 'course' || !(a.inp || NONE_).length || !rq.every(q => this.has(st, q))) continue; const r = rate(a, 0); if (!r) continue; const t = w / per(a, r); if (t > 1.5 * t0) continue; let f = 1, any = false",
  "if (a === own || a.kind === 'combat' || a.kind === 'course' || !(a.inp || NONE_).length || !rq.every(q => this.has(st, q)) || this.tier(st, a.key) === own) continue; const r = rate(a, 0); if (!r || this.item(r, what) < 0) continue; const t = w / per(a, r); if (t > 1.5 * t0) continue; let f = 1, any = false")
r("if (this.mat[i] || i !== what && (uses.get(i) || 0) >= 0.9 * q) continue; any = true;", "if (this.mat[i] || (uses.get(i) || 0) >= 0.9 * q) continue; any = true;")
wr('planner.js', s)
