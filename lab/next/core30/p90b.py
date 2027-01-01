import sys
J=sys.argv[1]
if not J.endswith('/'): J+='/'
def patch(f,l):
    p=J+f; s=open(p).read()
    for a,b in l:
        assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
patch('planner.js',[("  /* A fight that brings Slayer Coins pays for part of its own food","""  /* what a Slayer Coin brings with the best pack that can be bought at state st: [hitpoints of food, prayer points] */
  coinage(st) {
    let o = [0, 0]; for (const [, c, rq, l] of this.vouchers()) { if (!rq.every(y => this.has(st, y))) continue; let h = 0, p = 0; for (const [i, n] of l) { h += n * (this.foodHeal[i] || 0); p += n * (this.bonePt[i] || 0) } if (h / c > o[0]) o = [h / c, p / c] } return o
  }
  /* A fight that brings Slayer Coins pays for part of its own food""")])
# rival: the coins that a fight brings beyond what later steps count on feed it (Denkfehler 145)
patch('search.js',[("const u = t * q0 / q, m = Math.max(0, r.need * u - eats - r0.need * t); const w = Math.max(0, c0 * t - this.item(r, C) * u - coin[k + 1]), g = t - u - 0.08 * w - 0.05 * Math.max(0, (r.pp || 0) * u - (r0.pp || 0) * t);","const u = t * q0 / q, w = c0 * t - this.item(r, C) * u - coin[k + 1], own = 0.9 * Math.max(0, -w), m = Math.max(0, r.need * u - eats - r0.need * t - own * feed[0]), g = t - u - 0.08 * Math.max(0, w) - 0.05 * Math.max(0, (r.pp || 0) * u - (r0.pp || 0) * t - own * feed[1]);"),
("const eats = Math.max(0, food[k + 1]), c0 = r0.n ? this.item(r0, C) : 0, z = [],","const eats = Math.max(0, food[k + 1]), c0 = r0.n ? this.item(r0, C) : 0, feed = this.coinage(st), z = [],")])
print('ok')
