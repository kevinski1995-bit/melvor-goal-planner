# p31b.py <js folder>: a stored plan for a running game: its small gathering steps of the first two days go before the first repair, when the character has most of what they train behind it; what is needed comes back where it is needed
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
r('''  /* A stored plan (genes, from a new character on) for a running game S: steps with a fixed time whose training S has behind it fall away, and the one it is in the middle of gets shorter. The money some of them made comes from the best way that is open now, where it is missing */
  outrun(genes, S) {
    if (!genes.some(x => x.k === 'do' && x.u[0] === 'sec')) return genes;''','''  /* the small steps of the first hours of a plan that gather something (no equipment): [block, ..] */
  specks(p, hours = 48, small = 1800) {
    const S = p.snap, l = []; for (let k = 0; k < p.genes.length && S[k + 1] && S[k][0] < 3600 * hours; k++) { const x = p.genes[k], d = S[k + 1][0] - S[k][0]; if (x.k === 'do' && x.a !== 'AGI' && x.u[0] === 'have' && !x.pin && d > 1 && d < small && !this.isgear(x.u[1]) && !this.gItem[x.u[1]] && !/^(cleared|tasks|kills|pet|upgrade):/.test(this.T.items[x.u[1]])) l.push(k) } return l
  }
  /* A stored plan (genes, from a new character on) for a running game S: steps with a fixed time whose training S has behind it fall away, and the one it is in the middle of gets shorter. The money some of them made comes from the best way that is open now, where it is missing.
     The small gathering steps of its first two days (shrimps, ore, knives for a fight that gives meat ..) go when what uses them within two hours is behind S, or goes as well: what is needed of them later is gathered where it is needed */
  outrun(genes, S) {
    if (!genes.some(x => x.k === 'do' && (x.u[0] === 'sec' || x.u[0] === 'have'))) return genes;''')
r("    return genes.flatMap((x, k) => {\n      if (x.k !== 'do' || x.u[0] !== 'sec' || x.a === 'AGI' || x.u[3] === 'have' || x.u[3] === 'marks') return [x]; const A = p.snap[k][1], B = p.snap[k + 1][1], a = this.act(x.a), F = a.kind === 'combat' ? this.T.cs.filter(s => s !== this.HP) : [a.skill], s = F.reduce((b, s) => B.xp[s] - A.xp[s] > B.xp[b] - A.xp[b] ? s : b), [f, i] = x.u[3] === 'mxp' ? ['mxp', x.u[4]] : ['xp', s]\n      const from = A[f][i], to = B[f][i], w = to > from ? Math.max(0, Math.min(1, (to - S[f][i]) / (to - from))) : 1; return w < 0.001 ? [] : w > 0.999 ? [x] : [{ ...x, u: ['sec', x.u[1], x.u[2] * w, ...x.u.slice(3)] }]\n    })",
"""    const rest = (x, k) => {      // how much of its training is still to be done
      const A = p.snap[k][1], B = p.snap[k + 1][1], a = this.act(x.a), F = a.kind === 'combat' ? this.T.cs.filter(s => s !== this.HP) : [a.skill], s = F.reduce((b, s) => B.xp[s] - A.xp[s] > B.xp[b] - A.xp[b] ? s : b), [f, i] = x.u[3] === 'mxp' ? ['mxp', x.u[4]] : ['xp', s], from = A[f][i], to = B[f][i]; return to > from ? Math.max(0, Math.min(1, (to - S[f][i]) / (to - from))) : 1
    }, out = new Set(), past = (y, j) => out.has(j) || (y.k === 'buy' ? !!S.own[y.g] : y.k === 'do' && y.a !== 'AGI' && y.u[0] !== 'have' && !this.earns(y.u) && y.u[0] !== 'goal' && rest(y, j) < 0.001)
    if (this.T.step) for (const k of this.specks(p).reverse()) { const i = p.genes[k].u[1], t = p.snap[k + 1][0] + 7200; let j = k + 1; while (j < p.genes.length && p.snap[j][0] <= t && !(p.uses[j].includes(i) && !past(p.genes[j], j))) j++; if (j >= p.genes.length || p.snap[j][0] > t) out.add(k) }
    return genes.flatMap((x, k) => { if (out.has(k)) return []; if (x.k !== 'do' || x.u[0] !== 'sec' || x.a === 'AGI' || x.u[3] === 'have' || x.u[3] === 'marks') return [x]; const w = rest(x, k); return w < 0.001 ? [] : w > 0.999 ? [x] : [{ ...x, u: ['sec', x.u[1], x.u[2] * w, ...x.u.slice(3)] }] })""")
# clearing uses the same list
i=s.index("    const crumbs = q => q.genes.map((x, k) => k).filter("); j=s.index("\n",i); s=s[:i]+s[j+1:]
r("const w = crumbs(p), all = q =>","const w = this.specks(p), all = q =>"); r("const n = w.length - crumbs(z).length;","const n = w.length - this.specks(z).length;")
r("clearing(p, hours = 48, small = 1800) {","clearing(p) {")
open(f,'w').write(s)
