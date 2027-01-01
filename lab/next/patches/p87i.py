import sys
D=sys.argv[1]
p=D+'/planner.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# Denkfehler 83: a plan that is made over in the middle of a game lacked one slot (177 bought, 178 needed), and as its last purchase was made before, a new one came with ten more: 50M GP, 14 h. A new plan would have put that one slot into the purchase before.
# Up to four slots that are missing until the next purchase or the end now come alone, with what costs no more than a two hundredth of the time that is left on top
r("""if (prev >= (this.floor || 0) && !(z && z[0] > prev)) { out.push([prev + 1, top, -1]); got = top; continue } } if (top > n && top - n <= 4) n = top
      }""","""if (prev >= (this.floor || 0) && !(z && z[0] > prev)) { out.push([prev + 1, top, -1]); got = top; continue } if (this.close && prev < (this.floor || 0) && top - from <= 4) { n = top + this.pillow(pl, k, top, 0.005); fine = true } } if (top > n && top - n <= 4) n = top
      }""")
r("""const c = this.pillow(pl, k, ask); let n = ask + c; if (j >= 0""","""const c = this.pillow(pl, k, ask); let n = ask + c, fine = false; if (j >= 0""")
r("""out.push([at, n, -1, ask > bare]); got = n; j = -1""","""out.push([at, n, -1, ask > bare, undefined, fine]); got = n; j = -1""")
r("""  pillow(pl, k, m) {
    const c = this.cushion, S = pl.snap, g = pl.genes, p = this.slotp, left = S[S.length - 1][0] - S[k][0]; if (!(c > 0) || !(left < 360000) || !(m + c < p.length)) return c; let w = 0""",
"""  pillow(pl, k, m, part = 0.1) {
    const c = this.cushion, S = pl.snap, g = pl.genes, p = this.slotp, left = S[S.length - 1][0] - S[k][0]; if (!(c > 0) || part === 0.1 && !(left < 360000) || !(m + c < p.length)) return c; let w = 0""")
r("""while (n > 0 && p[m + n] - p[m] > 0.1 * left * w) n--; return n""","""while (n > 0 && p[m + n] - p[m] > part * left * w) n--; return n""")
# such a purchase is enough as it is (sure)
r("""const own = g[y && y.k === 'slots' ? j - 1 : j], now = own.n;""","""const own = g[y && y.k === 'slots' ? j - 1 : j], now = own.n; if (alone) (this.sure ||= new WeakSet()).add(own);""")
r("""for (const [j, n, set, q, full] of z.list.slice().reverse().sort((a, b) => b[0] - a[0])) {""","""for (const [j, n, set, q, full, alone] of z.list.slice().reverse().sort((a, b) => b[0] - a[0])) {""")
open(p,'w').write(s)
