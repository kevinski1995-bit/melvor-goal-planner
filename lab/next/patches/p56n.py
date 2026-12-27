#!/usr/bin/env python3
"""p56n: js55m -> js55n. harness: the step that trains Summoning on purpose goes to the end even when the plan is a tenth longer at first (its fish paid for a purchase), both plans get their tablets, the better one stays"""
import sys, shutil, os
S, D = '/tmp/m17/js55m', '/tmp/m17/js55n'
if os.path.exists(D): shutil.rmtree(D)
shutil.copytree(S, D)
def r(f, a, b, n=1):
    p = D + '/' + f; t = open(p).read(); c = t.count(a)
    if c != n: sys.exit('%s: %d times %r' % (f, c, a[:90]))
    open(p, 'w').write(t.replace(a, b))
r('search.js', "if (this.repair(q, p.T * 1.002, k, 40) && this.score(q) < 1.001 * this.score(p)) p = q }\n      for (let n = 0;", "if (this.repair(q, p.T * 1.12, k, 60)) { if (this.score(q) < 1.001 * this.score(p)) p = q; else late = q } }      // (behind at first when what that step brings has paid for something: with its tablets it may come out ahead all the same)\n      const wear = p => { for (let n = 0;")
r('search.js', "no.set(q.genes[k], no.get(x)); if (this.repair(q, p.T, k, 60) && this.score(q) < this.score(p) - 1e-6) p = q\n      }\n    } finally { this.leash = leash } return p", "no.set(q.genes[k], no.get(x)); if (this.repair(q, p.T, k, 60) && this.score(q) < this.score(p) - 1e-6) p = q\n      } return p }\n      if (late) { const stop = end; end = Date.now() + 0.6 * (stop - Date.now()); this.unworn = no = new WeakMap(); const q = wear(late); end = stop; this.unworn = no = kept; if (this.score(q) < this.score(p) - 1e-6) p = q } p = wear(p)\n    } finally { this.leash = leash; this.unworn = kept } return p")
r('search.js', "const SM = this.SUM, no = this.unworn ||= new WeakMap(), leash = this.leash,", "const SM = this.SUM, kept = this.unworn ||= new WeakMap(), leash = this.leash; let no = kept, late = null; const")
print('js55n ok')
