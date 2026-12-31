#!/usr/bin/env python3
"""p79a (js/search.js): a stored plan that is made to fit (refit) for a player whose plots grow the herbs: right after the first attempt the brewing goes to the end (sow), and all further attempts start from that list.
   Before, the first 85 s of "all skills 99" went into other attempts at a plan that let the thief steal herbs for 1'250 hours"""
import sys
D=sys.argv[1]; n=0
def patch(name,l):
    global n; f=f'{D}/{name}'; s=open(f).read()
    for a,b,*c in l:
        c=c[0] if c else 1; assert s.count(a)==c,(name,s.count(a),a[:90]); s=s.replace(a,b); n+=1
    open(f,'w').write(s)
patch('search.js',[
 ("    if (best && this.T.step) rest = this.stale(genes = this.belate(genes, best), this.start_); if (best && secs > 15) {",
  """    if (best && this.farm !== null) {      // the player's plots grow the herbs: brewing at the end, and the further attempts are made of that list
      const due = this.due; let q = best; this.due = 0; try { q = this.sow(best, best.genes.length > 700 ? 40 : best.genes.length > 300 ? 20 : 10) } finally { this.due = due } if (this.score(q) < this.score(best) - 1e-6) { best = q; low = q.T + (limit < Infinity ? this.regain(q) : 0); genes = q.genes.filter(x => x.k !== 'slots'); rest = this.stale(genes, this.start_); if (say) say(q) }
    }
    if (best && this.T.step) rest = this.stale(genes = this.belate(genes, best), this.start_); if (best && secs > 15) {"""),
])
print(n,'changes')
