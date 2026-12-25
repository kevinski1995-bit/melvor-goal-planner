# p30h.py <js folder>: sift looks at steps with a fixed time, too, when they work for money or train something slowly (7 min of Raw_Shrimp at Fishing 74 stood among the first steps of a plan); those that make part of a thing stay out: the next step would only take longer
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
a="&& dur(p, k) > 1 && dur(p, k) < 900 && !(x.u[0] === 'sec' && x.u.length > 3) && !asked(x))"; assert s.count(a)==1
s=s.replace(a,"&& dur(p, k) > 1 && dur(p, k) < 900 && !part(x) && !asked(x))")
a="if (x.k !== 'do' || x.u[0] === 'sec' && x.u.length > 3 || asked(x) || !(dur(p, k) > 1)) { k++; continue }"; assert s.count(a)==1
s=s.replace(a,"if (x.k !== 'do' || part(x) || asked(x) || !(dur(p, k) > 1)) { k++; continue }")
a="asked = this.asks(), stat = this.sifted = { tried: 0, ok: 0, from: p.T, n: p.genes.length }"; assert s.count(a)==1
s=s.replace(a,"asked = this.asks(), part = x => x.u[0] === 'sec' && x.u.length > 3 && x.u[1] !== 1 && !/^m?xp$/.test(x.u[3]), stat = this.sifted = { tried: 0, ok: 0, from: p.T, n: p.genes.length }")
# what was tried for nothing is kept from call to call: with a long plan a piece of work has time for ten tries, and always the same first ones were tried
a="const some = l => { if (!l.length || Date.now() > end || without(l) || l.length < 2) return; const h = l.length >> 1;"; assert s.count(a)==1
s=s.replace(a,"const M = this.sifts ||= { one: new WeakSet(), sets: new WeakMap() }; const some = l => { if (!l.length || Date.now() > end) return; const x = l[0][0], w = M.sets.get(x) || new Set(); if (!w.has(l.length)) { if (without(l)) return; M.sets.set(x, w.add(l.length)) } if (l.length < 2) return; const h = l.length >> 1;")
a="|| part(x) || asked(x) || !(dur(p, k) > 1)) { k++; continue }"; assert s.count(a)==1
s=s.replace(a,"|| part(x) || asked(x) || M.one.has(x) || !(dur(p, k) > 1)) { k++; continue }")
a="if (best) { p = best; stat.ok++ } else k++\n    } }"; assert s.count(a)==1
s=s.replace(a,"if (best) { p = best; stat.ok++ } else { if (Date.now() < end) M.one.add(x); k++ }\n    } }")
a="comb(near, hours)      // (waste: what nothing ever uses)\n    stat.to = p.T;"; assert s.count(a)==1
s=s.replace(a,"comb(near, hours)      // (waste: what nothing ever uses)\n    if (Date.now() < end) this.sifts = null; stat.to = p.T;")
a="    for (const x of l.reverse()) { \n      if (Date.now() > end) break; const k = p.genes.indexOf(x), u = x.u,"
if s.count(a)!=1: a="    for (const x of l.reverse()) {\n      if (Date.now() > end) break; const k = p.genes.indexOf(x), u = x.u,"
assert s.count(a)==1, s.count(a)
s=s.replace(a,"    const M = this.lazes ||= new WeakSet(); let all = true; for (const x of l.reverse()) {\n      if (M.has(x)) continue; if (Date.now() > end) { all = false; break } const k = p.genes.indexOf(x), u = x.u,")
a="{ p = q; if (at < 0) stat.gone++; else stat.moved++ }\n    } stat.to = p.T; return p"; assert s.count(a)==1, s.count(a)
s=s.replace(a,"{ p = q; if (at < 0) stat.gone++; else stat.moved++ } else M.add(x)\n    } if (all) this.lazes = null; stat.to = p.T; return p")
a="const y = p.genes[m]; if (!mine(x, y)) continue; n++;"; assert s.count(a)==1, s.count(a)
s=s.replace(a,"const y = p.genes[m]; if (!mine(x, y) || M.get(x)?.has(y)) continue; n++;")
a="{ p = q; stat.ok++; k--; break }\n      }\n    } stat.to = p.T; return p"; assert s.count(a)==1, s.count(a)
s=s.replace(a,"{ p = q; stat.ok++; k--; break } M.set(x, (M.get(x) || new WeakSet()).add(y))\n      }\n    } if (Date.now() < end) this.twins_ = null; stat.to = p.T; return p")
a="stat = this.gathered = { from: p.T, tried: 0, ok: 0 }, mine ="; assert s.count(a)==1, s.count(a)
s=s.replace(a,"stat = this.gathered = { from: p.T, tried: 0, ok: 0 }, M = this.twins_ ||= new WeakMap(), mine =")
open(f,'w').write(s)
