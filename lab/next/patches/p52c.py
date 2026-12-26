# potions of a lower tier: how many can still come of a recipe before its mastery opens the next tier
import sys
d = sys.argv[1]; p = d + '/planner.js'; s = open(p).read()
a = "  makers(i) { if (!this.makers_) {"; assert s.count(a) == 1
s = s.replace(a, """  /* a potion of a lower tier can only be made until the mastery of its recipe opens the next one. How many more can come of it, with those that potions of the tier before it are turned into: [at the very most (two from every action,
     nothing on that gives more mastery), when no action gives two]. Infinity: the best tier, no potion, or it can be had in another way as well */
  brewable(st, i) {
    const none = [Infinity, Infinity]; this.brew(st, i); const z = this.brews.get(i); if (!z) return none; const T = this.T, l = T.tiers[z[0]], a = T.acts[l[z[1]]], b = T.acts[l[z[1] + 1]], top = b && b.reqs.find(q => q[0] === 1); if (!top) return none
    const low = z[1] ? T.acts[l[z[1] - 1]].out[0][0] : -1, up = T.shop.filter(y => y[0] === i); if (up.some(y => y[4].length !== 1 || y[4][0][0] !== low) || T.open.some(y => y[1].some(x => x[0] === i)) || this.byItem && (this.byItem.get(i) || []).length) return none
    const s2 = this.copy(st); for (const q of a.reqs) if (q[0] === 0) s2.xp[q[1]] = Math.max(s2.xp[q[1]], q[2]); else if (q[0] === 1) s2.mxp[q[1]] = Math.max(s2.mxp[q[1]], q[2]); let n = 0
    while (s2.mxp[a.m] < top[2] - 1e-6) { s2.cm = undefined; s2.ok = 0; this.sync(s2); const x = s2.mxp[a.m], y = Math.min(top[2], this.xpt[this.level(x)]), r = this.rec(s2, a, 0, NOGEAR); if (!(r.mxp > 0) || !(y > x)) return none; n += (y - x) / r.mxp * r.aps; s2.mxp[a.m] = y }
    n = Math.ceil(n); const m = low >= 0 && up.length ? this.brewable(st, low).map(x => (x + st.items[low]) / up[0][4][0][1] * (up[0][2] || 1)) : [0, 0]; return [2 * n + m[0], n + m[1]]
  }
""" + a)
open(p, 'w').write(s)
