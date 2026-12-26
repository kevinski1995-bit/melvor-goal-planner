# p47a: route looks at a fight with the two best prayers as well, and with the clothes that spare food when nothing else survives (the Elder Vampire cannot be fought without prayers, so the way to the Elder Crown was "none");
# what it finds on the way is remembered (every fight once per moment, every way that no loop cut short), so a round of quest takes seconds in short plans as well
import sys
f=sys.argv[1]+'/search.js'; s=open(f,encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("if (deep > 7 || seen.has(i)) return null; const id = i + '|' + n; if (memo.has(id)) return memo.get(id); const S = new Set(seen).add(i),",
  "if (deep > 7 || seen.has(i)) { if (memo.hit) memo.hit.add(deep > 7 ? -1 : i); return null } const id = i + '|' + n; if (memo.has(id)) return memo.get(id); const above = memo.hit, hit = memo.hit = new Set(), S = new Set(seen).add(i),")
r("for (const q of a.reqs) { const e = q[0] === 2 ? T.eq.findIndex(e => e.i === q[1]) : -1; if (e >= 0 && !eq.includes(e)) eq.push(e) } const r = this.fight(st, a, lv, eq.sort((x, y) => x - y), undefined, this.finite, 0), f = typeof r === 'string' ? 0 : this.item(r, i); if (!(f > 0)) continue",
  "for (const q of a.reqs) { const e = q[0] === 2 ? T.eq.findIndex(e => e.i === q[1]) : -1; if (e >= 0 && !eq.includes(e)) eq.push(e) } const key = 'f' + a.idx + '|' + lv.join(); let l = memo.get(key), r = null, f = 0, c = 0, w = 1e300; if (!l) { eq.sort((x, y) => x - y); const two = this.pairs(st, T.styles[a.style].at), go = v => [this.fight(st, a, lv, eq, undefined, this.finite, v), v], ok = z => typeof z[0] !== 'string'; l = two.map(go).filter(ok); if (!l.length) l = two.map(v => go(this.vary(this.vars[v], { lam: 2 }))).filter(ok); memo.set(key, l) }      // (some foes can only be fought with prayers)\n      for (const [q, v] of l) { const y = this.item(q, i), z = y > 0 ? (1 + (q.need || 0) * Math.min(this.cf, 0.05) + (q.pp || 0) * this.cb) / y : 1e300; if (z < w) { w = z; r = q; f = y; c = v } } if (!r) continue")
r("net = Math.max(0.05 * secs, secs * (1 + (r.need || 0) * Math.min(this.cf, 0.05)) -", "net = Math.max(0.05 * secs, secs * (1 + (r.need || 0) * Math.min(this.cf, 0.05) + (r.pp || 0) * this.cb) -")
r("steps: [...y.steps, { a, at: a.key.slice(0, a.key.lastIndexOf(':')), i, n, secs, net }] }", "steps: [...y.steps, { a, c, at: a.key.slice(0, a.key.lastIndexOf(':')), i, n, secs, net }] }")
r("} if (!deep) memo.set(id, best); return best", "} hit.delete(i); if (!deep || !hit.size) memo.set(id, best); if (above) for (const x of hit) above.add(x); memo.hit = above; return best")
r("{ x: { k: 'do', a: z.a.key, c: 0, u: ['have', z.i, z.n], p: 1 }, at: z.at, t: z.secs }", "{ x: { k: 'do', a: z.a.key, c: z.c || 0, u: ['have', z.i, z.n], p: 1 }, at: z.at, t: z.secs }")
open(f,'w',encoding='utf8').write(s)
