# p30g.py <js folder>: (1) helped: an entry of the pool's order whose own target is reached no longer counts as "this mastery is next in line" (such a block asked for a millionth of a piece for ever); the pool pays only up to the target of the entry
# (2) loan: what the same block asks for again and again is lent in growing amounts
import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
a="""    if (!this.scarce(st, s, top)) for (const z of this.order(st, s) || NONE_) { if (z.m === a.m) break; if (st.xp[s] < z.need) continue; const q = this.toNext(st, z.m, z.x); if (q > 0 && q <= top) return -1 }"""
b="""    let lim = -1; if (this.scarce(st, s, top)) lim = this.masteries(s).find(z => z.m === a.m)?.x ?? -1; else for (const z of this.order(st, s) || NONE_) { const q = this.toNext(st, z.m, z.x); if (!(q > 0) || st.xp[s] < z.need) continue; if (z.m === a.m) { lim = z.x; break } if (q <= top) return -1 } if (lim < 0) return -1      // (lim: the pool pays this one up to here)"""
assert s.count(a)==1; s=s.replace(a,b)
a="""o = Math.min(e, x - y); let d = (e - P) / (v + p); if (d <= 0) { P -= e; y += e; continue }"""
b="""o = Math.min(e, x - y); if (y >= lim - 1e-3) { T += o / v; y += o; continue } let d = (e - P) / (v + p); if (d <= 0) { P -= e; y += e; continue }"""
assert s.count(a)==1; s=s.replace(a,b)
a="""let k = old ? from : 0, ok = false; this.close = false; this.lends = true"""
assert s.count(a)==1; s=s.replace(a,"""let k = old ? from : 0, ok = false, last = null; this.close = false; this.lends = true""")
a="""if (!(e instanceof Short)) throw e; k = Math.min(e.k, B.genes.length); if (e.kind === 'glove')"""
assert s.count(a)==1; s=s.replace(a,"""if (!(e instanceof Short)) throw e; k = Math.min(e.k, B.genes.length); const x = B.genes[k], more = last && last[0] === x && last[1] === e.kind && last[2] === e.what ? 2 * last[3] : 0, amt = Math.max(e.amt || 1, more); last = [x, e.kind, e.what, amt]; if (e.kind === 'glove')""")
a="""n: (e.amt || 1) * (e.kind === 'item' || e.kind === 'gp' ? 1.02 : 1) + 1e-6,"""
assert s.count(a)==1; s=s.replace(a,"""n: (e.kind === 'item' || e.kind === 'gp' ? amt * 1.02 : e.amt || 1) + 1e-6,""")
open(f,'w').write(s)
