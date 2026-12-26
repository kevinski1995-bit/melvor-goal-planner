# p49f: a step of a combined list that brings nothing any more (a fight for Prayer whose floors leave no bones, tablets that were eaten elsewhere) ended the whole repair. In a list made of several plans, and in a plan that is made over, it gives up its floors first and goes then
import sys
p=sys.argv[1]+'/planner.js'; s=open(p,encoding='utf8').read()
a="e.kind === 'no' && !e.at && !(this.firm && this.beaten(pl, e.k)) || e.kind === 'late'"; assert s.count(a)==1
s=s.replace(a,"e.kind === 'no' && !e.at && !(this.firm && this.beaten(pl, e.k)) && !((this.guides || this.fresh_) && this.barren(pl, e.k)) || e.kind === 'late'")
a="  /* block k is a fight that is lost (a plan made under other rules, this.firm)"; assert s.count(a)==1
s=s.replace(a,"""  /* block k brings nothing any more, in a list put together from several plans or a plan that is made over: first without what it should leave for later blocks (b), then it goes. What it was there for is asked for again where it is missing */
  barren(pl, k) { const g = pl.genes, x = g[k]; if (!x) return false; if (x.b) { const { b, ...y } = x; g[k] = y } else g.splice(k, 1); return true }
"""+a)
open(p,'w',encoding='utf8').write(s); print('ok')
