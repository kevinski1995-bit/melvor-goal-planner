# p52v.py <js folder>: several goals, the plan begins with fewer of their own plans. What one goal has a plan of its own for, another one often gives by the way, or it is far cheaper at the end (GP with Magic 99 instead of from level 1, a mastery that the pool pays):
# Magic 99 alone and the repair for the rest 335.8 h, all of them in the best order 346.6 h; two of five plans 252.6 h instead of 347. The beginnings of the race left out one part at most. whittle takes one part after the other out of the best order
# as long as the mended plan gets shorter. A try ends as soon as it is longer than the best one so far
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
a="  /* Several ways to begin: the parts of several goals in different orders,"
assert s.count(a)==1, s.count(a)
s=s.replace(a,"""  /* Several goals: which of their own plans the beginning needs at all. parts: a list of blocks for each goal, order: numbers of parts, the best order so far. One part after the other is taken out as long as the mended plan gets shorter
     (the repair puts behind it what is missing, with the levels and the money of that moment). The blocks of the best plan, null: nothing can be left out. this.whittled: { from, to, order, tried } */
  whittle(parts, order, secs = 5) {
    const t0 = Date.now(), end = t0 + 1000 * secs, due = this.due, stat = this.whittled = { from: 0, to: 0, order, tried: 0, secs: 0 }; let o = order.slice(), best = null, top = Infinity
    const fit = l => { const p = this.plan(this.stale(l.flatMap(i => parts[i]).map(x => ({ ...x })), this.start_)); stat.tried++; return this.repair(p, top, 0, 300) ? p : null }
    this.due = due > 0 ? Math.min(due, end) : end; try {
      best = fit(o); if (!best) return null; stat.from = stat.to = top = best.T; const worth = i => { let t = 0; const own = new Set(parts[i].map(x => x.a + '|' + (x.u || []).slice(0, 2))); best.genes.forEach((x, k) => { if (x.k === 'do' && own.has(x.a + '|' + (x.u || []).slice(0, 2))) t += best.snap[k + 1][0] - best.snap[k][0] }); return t }
      for (let more = true; more && o.length > 1 && Date.now() < end;) { more = false; const w = new Map(o.map(i => [i, worth(i)])); for (const i of o.slice().sort((a, b) => w.get(b) - w.get(a))) { if (Date.now() > end) break; const q = o.filter(j => j !== i), p = fit(q); if (p && p.T < 0.999 * top) { o = q; best = p; stat.to = top = p.T; stat.order = o; more = true; break } } }
    } finally { this.due = due; stat.secs = (Date.now() - t0) / 1000 } return o.length < order.length ? best.genes.map(x => ({ ...x })) : null
  }
"""+a)
a="const t = Date.now(), g = typeof f === 'function' ? f() : f, z = { g, S: this.offer(), p: null, t: 0 };"
assert s.count(a)==1, s.count(a)
s=s.replace(a,"const t = Date.now(), g = typeof f === 'function' ? f() : f; if (!g) continue; const z = { g, S: this.offer(), p: null, t: 0 };")
open(p,'w').write(s); print('ok')
