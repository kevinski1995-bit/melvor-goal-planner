# p50a: a changed plan is given up as soon as it is behind the plan it was made from (pl.ref) by more than the limit allows and leash seconds, at the same block: in plans of thousands of steps a fifth of the time went into tries that had lost long before
import sys
p=sys.argv[1]+'/planner.js'; s=open(p,encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("snap: [[0, this.start_]], logs: [], n: [], uses: [], T: Infinity, from: null, why: undefined,","snap: [[0, this.start_]], logs: [], n: [], uses: [], T: Infinity, from: null, ref: null, why: undefined,")
r("clone(p) { const from = p.snap.length > p.genes.length ? p : p.from; if (from === p) p.from = null; return {","clone(p) { const from = p.snap.length > p.genes.length ? p : p.from, ref = from === p ? p : p.ref; if (from === p) p.from = p.ref = null; return {")
r("uses: p.uses.slice(), T: p.T, from, why: undefined,","uses: p.uses.slice(), T: p.T, from, ref, why: undefined,")
r("// from: the plan it is changed from, see makeup","// from: the plan it is changed from, see makeup; ref: the plan it has to beat, see simulate (another one after loan)")
r("const p = same(this.plan(genes)); p.from = B; return p","const p = same(this.plan(genes)); p.from = B; if (old && old.snap.length > old.genes.length) p.ref = old; return p")
r("if (was) this.priced(was); pl.from = null;","if (was) this.priced(was); pl.from = pl.ref = null;")
r("""    const g = pl.genes; from = Math.min(from, pl.uses.length, pl.snap.length - 1); pl.snap.length = from + 1;""","""    const g = pl.genes, R = limit < 1e15 && this.leash > 0 && pl.ref && pl.ref.snap.length > pl.ref.genes.length ? pl.ref : null, far = R ? Math.max(0, limit - R.T) + Math.max(this.leash, 0.001 * R.T) : 0, off = R ? R.genes.length : 0      // (behind the old plan by more than that at the same block: nothing made up for it in any try that was looked at)
    from = Math.min(from, pl.uses.length, pl.snap.length - 1); pl.snap.length = from + 1;""")
r("pl.uses.push(this.usl); if (t2 >= this.upto) throw new Short(k, 'late') }","pl.uses.push(this.usl); if (t2 >= this.upto) throw new Short(k, 'late'); if (R) { const j = k + off - g.length; if (j >= 0 && R.genes[j] === g[k] && t2 - R.snap[j + 1][0] > far) throw new Short(k, 'late') } }")
r("this.slims = true; this.beat = Infinity;","this.slims = true; this.leash = 14400; this.beat = Infinity;")
open(p,'w',encoding='utf8').write(s); print('ok')
