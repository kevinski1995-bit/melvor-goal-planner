import sys
d=sys.argv[1]
def patch(f, reps):
    p=f'{d}/{f}'; s=open(p).read()
    for a,b in reps:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
patch('core.js',[
 ("acc (Slayer tasks of a whole tier): 0 = the monsters with the most experience for which the coins last, -1 = most coins, k = the best k",
  "acc (Slayer tasks of a whole tier): 0 = the monsters with the most experience for which the coins last, -1 = most coins, k = the best k, -10 - n = the most experience when the food takes n tenths of a second for 10 hitpoints"),
 ("(acc < 0 ? '#coins' : acc ? '#best=' + acc : '')","(acc < -9 ? '#food=' + (-10 - acc) : acc < 0 ? '#coins' : acc ? '#best=' + acc : '')"),
 ("ex.includes('coins') ? -1 : +(get('best') || 0)","ex.includes('coins') ? -1 : get('food') ? -10 - get('food') : +(get('best') || 0)"),
 ("t: 1 / this.item(r, T.slay[q].done) }) } Q.set.set(key, l); return l","t: 1 / this.item(r, T.slay[q].done), f: r.need || 0 }) } Q.set.set(key, l); return l"),
 ("    const o = []; l.sort(acc < 0 ? (x, y) => y.c - x.c : (x, y) => y.x - x.x);","    if (acc < -9) return this.menu(l, N, S, slv, (-10 - acc) / 10); const o = []; l.sort(acc < 0 ? (x, y) => y.c - x.c : (x, y) => y.x - x.x);"),
 ("  /* mean number of paid rolls until one monster of the tier comes up again","""  /* the same when food takes w seconds for 10 hitpoints: the most experience in the time for the fights and their food */
  menu(l, N, S, slv, w) {
    const o = [], v = y => y.x / (1 + w * y.f); l.sort((x, y) => v(y) - v(x)); let t = 0, x = 0, c = 0, f = 0; const m = S.more * (10 + Math.floor(slv / 5)), len = S.base + 2 * (slv + 1); for (let k = 1; k <= l.length; k++) {
      const z = l[k - 1]; t += z.t; x += z.x * z.t; c += z.c * z.t; f += z.f * z.t; let T1 = t + N - k, X = x, C = c - (N - k) * S.roll, F = f; const R = X / (T1 + w * F), long = []
      for (let j = 0; j < k; j++) { const y = l[j], d = m / len * (y.t - 1), g = y.c * d - S.ext, on = g >= 0 && v(y) >= R ? 1 : 0; long.push(on); if (on) { T1 += d; X += y.x * d; C += g; F += y.f * d } } o.push([X / (T1 + w * F), C / T1, k, long])
    }
    return o.sort((p, q) => (q[1] >= 0) - (p[1] >= 0) || (p[1] >= 0 ? q[0] - p[0] : q[1] - p[1]))
  }
  /* mean number of paid rolls until one monster of the tier comes up again"""),
 ("      if (v.acc || r.coin >= 0) return this.current(st, a, r);","      if (v.acc && v.acc > -10 || r.coin >= 0) return this.current(st, a, r);"),
])
