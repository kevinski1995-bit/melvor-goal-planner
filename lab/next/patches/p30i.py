# p30i.py <js folder>: (1) regain: herbs (leaf) are never sold as loot, what is left of them at the end of a plan is nothing to collect again (all99m counted 1'400 h for them, and the search went by that sum)
# (2) leftover: a money step of a stored plan whose training the running game has behind it goes; the money comes from the best way of now where it is missing (7 min of Raw_Shrimp at Fishing 74)
import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
a="for (const i of this.lying) if (!(old[i] > 1e-9) && this.enough[i] > 0 && A[i] > 0 && e[i] > 1e-9 && !this.stays(i, e[i])) x +="; assert s.count(a)==1
s=s.replace(a,"for (const i of this.lying) if (!(old[i] > 1e-9) && this.enough[i] > 0 && !this.leaf[i] && A[i] > 0 && e[i] > 1e-9 && !this.stays(i, e[i])) x +="); open(f,'w').write(s)
f=sys.argv[1]+'/search.js'; s=open(f).read()
a="if (x.k !== 'do' && x.k !== 'item') return x; if (u && u[0] === 'sec')"; assert s.count(a)==1
s=s.replace(a,"if (x.k !== 'do' && x.k !== 'item') return x; if (x.k === 'do' && i === G && over[k]) return cut; if (u && u[0] === 'sec')"); open(f,'w').write(s)
# (3) refit: steps with a fixed time whose training is behind the running game fall away (outrun)
f=sys.argv[1]+'/search.js'; s=open(f).read()
a="  refit(genes, secs, say = null) {\n"; assert s.count(a)==1
s=s.replace(a,a+"    genes = this.outrun(genes, this.start_)\n")
i=s.index("  /* A stored plan of some hundred blocks (genes) for a running game: made to fit again and again")
s=s[:i]+"""  /* A stored plan (genes, from a new character on) for a running game S: steps with a fixed time whose training S has behind it fall away, and the one it is in the middle of gets shorter. The money some of them made comes from the best way that is open now, where it is missing */
  outrun(genes, S) {
    if (!genes.some(x => x.k === 'do' && x.u[0] === 'sec')) return genes; const st = this.start_; let p = null; try { this.start_ = this.root(); p = this.plan(genes.map(x => ({ ...x }))); if (!this.plays(p)) return genes } finally { this.start_ = st; this.estimate() }
    return genes.flatMap((x, k) => {
      if (x.k !== 'do' || x.u[0] !== 'sec' || x.a === 'AGI' || x.u[3] === 'have' || x.u[3] === 'marks') return [x]; const A = p.snap[k][1], B = p.snap[k + 1][1], a = this.act(x.a), F = a.kind === 'combat' ? this.T.cs.filter(s => s !== this.HP) : [a.skill], s = F.reduce((b, s) => B.xp[s] - A.xp[s] > B.xp[b] - A.xp[b] ? s : b), [f, i] = x.u[3] === 'mxp' ? ['mxp', x.u[4]] : ['xp', s]
      const from = A[f][i], to = B[f][i], w = to > from ? Math.max(0, Math.min(1, (to - S[f][i]) / (to - from))) : 1; return w < 0.001 ? [] : w > 0.999 ? [x] : [{ ...x, u: ['sec', x.u[1], x.u[2] * w, ...x.u.slice(3)] }]
    })
  }
"""+s[i:]
open(f,'w').write(s)
