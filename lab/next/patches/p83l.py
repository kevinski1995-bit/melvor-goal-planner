#!/usr/bin/env python3
"""p83l.py <js folder>: (on js83k) what a herb of the plots costs depends on how much air they have: in long plans everything that is brewed at the end lies ripe for 60 to 180 hours, so herbs for potions before that cost next to nothing. Until now they cost a third of the plots' time, and potions looked too dear"""
import sys
D=sys.argv[1].rstrip('/')+'/'
def r(f,a,b,n=1):
    s=open(D+f).read(); assert s.count(a)==n,(f,a[:70],s.count(a)); open(D+f,'w').write(s.replace(a,b))
r('core.js',"this.tilth = this.flush = this.brews_ =","this.tilth = this.air_ = this.flush = this.brews_ =")
r('core.js',"  /* seconds of the plan that one piece of herb i costs, if the plots are what everything waits for (tilth: how much of that is so) */\n","""  /* how much the time of the plots counts at time t: next to nothing as long as all that is asked for from then on lies ripe for hours (air_, from furrow: t = when something is asked for, a = the least time that it and all later things lie there, d = when that is enough) */
  hurried(t) { const A = this.air_; if (!A) return 1; let lo = 0, hi = A.t.length; while (lo < hi) { const m = (lo + hi) >> 1; if (A.t[m] < t) lo = m + 1; else hi = m } return lo < A.t.length ? Math.max(0.03, 1 - A.a[lo] / A.d) : 0.03 }
  /* seconds of the plan that one piece of herb i costs, if the plots are what everything waits for (tilth: how much of that is so) */
""")
r('core.js',"return this.tilth * z.S[n] / ((z.Y[n + 1] - z.Y[n])","return this.tilth * this.hurried(st.hr || 0) * z.S[n] / ((z.Y[n + 1] - z.Y[n])")
r('search.js',"if (t > 1.7 * this.tilth || this.tilth > 1.7 * t) { this.tilth = t; this.tariffs_ = this.pr_ = this.glanced_ = null }","""const look = () => [0, 1, 2, 3, 4, 5, 6, 7].map(n => this.hurried(E.hr * n / 8)), was = look(), l = []; let a = Infinity; for (let o = m.o; o; o = o[0]) l.push([o[6], a = Math.min(a, o[6] - o[5])]); l.reverse(); this.air_ = { t: l.map(z => z[0]), a: l.map(z => z[1]), d: Math.max(21600, 0.02 * p.T) }; const now = look()
    if (t > 1.7 * this.tilth || this.tilth > 1.7 * t || now.some((x, n) => Math.abs(x - was[n]) > 0.3)) { this.tilth = t; this.tariffs_ = this.pr_ = this.glanced_ = null }""")
r('search.js',"/* what a herb of the plots is worth from now on (tilth), after how much of their time plan p uses: next to nothing while they stand idle */","/* what a herb of the plots is worth from now on (tilth, air_), after how much of their time plan p uses and how long what they grow lies there: next to nothing while they stand idle */")
