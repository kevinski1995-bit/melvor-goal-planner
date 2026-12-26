# p52n.py <js folder>: Search.jilt: single pieces that a running plan still collects for their bonus after bad luck: are they still worth it?
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
a="  /* long plans: the changed genes g (from block i on) only as far as gene x"
assert s.count(a)==1 and 'jilt(' not in s
s=s.replace(a,"""  /* A piece of equipment that the plan collects for its bonus (a rare drop above all): is it still worth its time? With bad luck the whole time for it lies ahead again, although the plan was made when hardly anything of it was
     missing. All steps for one such piece go at once, and those that cannot do without it, the most expensive piece first; the plan stays without it when it gets shorter. omit takes single steps, and in a long plan its turn comes late */
  jilt(p, secs = 3) {
    const end = Date.now() + 1000 * secs, due = this.due, stat = this.jilted = { from: p.T, tried: 0, ok: 0 }, asked = new Set(this.goal.items.map(z => z[0])), seen = new Set(), what = x => { if (x.k !== 'do') return -1; const u = x.u, i = u[0] === 'have' ? u[1] : u[0] === 'sec' && u[3] === 'have' ? u[4] : -1; return i >= 0 && this.eqItem[i] && !asked.has(i) ? i : -1 }
    while (Date.now() < end) {
      const l = new Map(); p.genes.forEach((x, k) => { const i = what(x); if (i < 0 || seen.has(i)) return; const z = l.get(i) || [0, k]; z[0] += p.snap[k + 1][0] - p.snap[k][0]; l.set(i, z) })
      let b = -1, t = Math.max(600, 2e-3 * p.T); for (const [i, z] of l) if (z[0] > t) { b = i; t = z[0] } if (b < 0) break
      seen.add(b); stat.tried++; const q = this.clone(p); q.genes = p.genes.filter(x => what(x) !== b); this.due = Math.min(due || Infinity, Math.max(end, Date.now() + 1500)); let r = this.score(p) - 1e-3, best = null; this.part = (pl, e) => { const y = pl.genes[e.k]; return !!y && y.k !== 'slots' && e.kind !== 'goal' && (e.kind === 'item' && e.what === b || y.k === 'do' && y.a.startsWith('combat:') && ((this.vars[y.c || 0] || {}).wear || []).includes(b)) }; try { for (const x of [q, this.plan(q.genes.slice())]) if (this.repair(x, x === q ? p.T : 1.06 * p.T + 3600, x === q ? l.get(b)[1] : 0, x === q ? 60 : 200) && this.score(x) < r) { best = x; r = this.score(x) } } finally { this.due = due; this.part = null }      // (mended close to the old plan, or freely: that may take longer in between)
      if (best) { stat.ok++; p = best }
    } return p
  }
"""+a)
open(f,'w').write(s); print('ok')
