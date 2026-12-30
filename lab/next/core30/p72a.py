#!/usr/bin/env python3
"""p72a.py <core folder>: steps of less than two minutes count as two more changes in the game (kko's 28 goals: 51 of 190 steps, 37 min in all, most of them tablets from what is left of each kind of fish), and a search move that leaves out those that save less than that"""
import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("return this.T.step * this.turns(p) + this.mess(p) * this.litter(p); let n = 0;","return this.T.step * this.turns(p) + this.mess(p) * this.litter(p) + Math.min(2 * this.T.step, 5e-4 * p.T) * this.crumbs(p); let n = 0;")
r("  // ---- estimates (only to choose sources)\n","""  /* Does block k take less than two minutes, and is it another action or variant than the one before it? Thirty of those ("Pig tablets" from what is left of each kind of fish) save half an hour in all, and nobody wants to see them: in the game each counts as two more changes (fuss), so that only those stay that are worth it */
  crumb(p, k) { const x = p.genes[k], S = p.snap; if (x.k !== 'do' || x.a === 'AGI' || x.pin || !S[k + 1]) return false; const d = S[k + 1][0] - S[k][0], w = p.genes[k - 1]; return d > 1 && d < 120 && !(w && w.k === 'do' && w.a === x.a && w.c === x.c) }
  crumbs(p) { let n = 0; for (let k = 0; k < p.genes.length; k++) if (this.crumb(p, k)) n++; return n }
  // ---- estimates (only to choose sources)
""")
open(f,'w').write(s); f=sys.argv[1]+'/search.js'; s=open(f).read()
r("  /* What has several recipes (Devil: of Topaz, Sapphire, Ruby, Emerald or Diamond)","""  /* steps of less than two minutes that save less than they count are left out, one after the other. past: those that stay, at which length of the plan */
  crumbly(p, secs = 0.5, past = this.crumbs_ ||= new WeakMap()) {
    const end = Date.now() + 1000 * secs; for (let k = 0; k < p.genes.length && Date.now() < end; k++) {
      const x = p.genes[k]; if (!this.crumb(p, k) || Math.abs(past.get(x) / p.T - 1) < 0.03) continue; past.set(x, p.T); const q = this.clone(p); q.genes = p.genes.filter((_, j) => j !== k); if (this.repair(q, p.T + 120, k, 40) && this.score(q) < this.score(p) - 1e-6) { p = q; k-- }
    } return p
  }
  /* What has several recipes (Devil: of Topaz, Sapphire, Ruby, Emerald or Diamond)""")
r("      if (S.open.length && left > 0.5 && S.count.forgo && (S.calm ? ","""      if (this.T.step && S.morsel !== best && S.dry > 1 && left > 0.3 && best.T > 3.6e4 && thrives('crumbs', 0.01, 0.1)) {      // steps of a minute that hardly save anything
        S.morsel = best; const p = this.crumbly(best, Math.min(0.6, left)), s = this.score(p); if (s < was - 1e-6) best = S.morsel = p; if (Date.now() - t > 5 || s < was - 1e-6) { note('crumbs', was, this.score(best), t); if (log && s < was - 1) console.log('   crumbs', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); continue }
      }
      if (S.open.length && left > 0.5 && S.count.forgo && (S.calm ? """)
r("{ seize: [4, (p, s) => this.seize(p, s)] } : {}, outset:","{ seize: [4, (p, s) => this.seize(p, s)] } : {}, ...this.T.step ? { crumbs: [1.5, (p, s) => this.crumbly(p, s)] } : {}, outset:")
r("...best.T > 7.2e4 ? ['seize'] : [], 'tidy',","...best.T > 7.2e4 ? ['seize'] : [], ...this.T.step ? ['crumbs'] : [], 'tidy',")
open(f,'w').write(s); f=sys.argv[1]+'/core.js'; s=open(f).read()
r("this.shelf_ = this.wars_ =","this.shelf_ = this.crumbs_ = this.wars_ =")
open(f,'w').write(s); print('p72a',f)
