# p30j.py <js folder>: outdone looked for the first time a better piece is there with a binary search, but a better piece can be used up and come again (Dragon Dagger): the whole plan and its rest found different times, and the rest then missed a slot (90 min). Now really the first time
import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
a="""    const l = this.better().get(i), N = pl.genes.length; let b = N + 1; if (l) for (const [j, reqs] of l) {
      const ok = z => { const s = pl.snap[z][1]; return s.items[j] >= 1 - 1e-9 && reqs.every(([s_, q]) => s_ >= 0 && s.xp[s_] >= this.X(q) - 1e-6) }; if (!ok(N)) continue
      let lo = 0, hi = N; while (lo < hi) { const m = lo + hi >> 1; if (ok(m)) hi = m; else lo = m + 1 } if (lo < b) b = lo
    } return b > N ? N + 1 : Math.max(k, b - 1)"""
assert s.count(a)==1
b="""    const l = this.better().get(i), N = pl.genes.length, M = this.dawn_ ||= new Map(); let b = N + 1; if (l) for (const [j, reqs] of l) {      // (dawn_: when each better piece can be worn first. It may be used up later on and come again)
      let lo = M.get(j); if (lo === undefined) { const ok = z => { const s = pl.snap[z][1]; return s.items[j] >= 1 - 1e-9 && reqs.every(([s_, q]) => s_ >= 0 && s.xp[s_] >= this.X(q) - 1e-6) }; lo = N + 1; if (ok(N)) { lo = 0; while (!ok(lo)) lo++ } M.set(j, lo) }
      if (lo < b) b = lo
    } return b > N ? N + 1 : Math.max(k, b - 1)"""
s=s.replace(a,b)
a="    const g = pl.genes, U = pl.uses, N = g.length, last = this.usedAt_.fill(-1), out = new Float64Array(N);"
assert s.count(a)==1
s=s.replace(a,"    this.dawn_ = null; const g = pl.genes, U = pl.uses, N = g.length, last = this.usedAt_.fill(-1), out = new Float64Array(N);")
open(f,'w').write(s)
