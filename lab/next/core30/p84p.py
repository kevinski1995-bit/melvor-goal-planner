# p84p: Denkfehler 50 (31.12.): a running plan that comes out longer because of a trifle. (1) A thing found earlier than planned (Amulet of Fishing) is worn in the step that trains Summoning with tablets: that fishes faster and takes a quarter more tablets for the same experience (h16 cut at 60: 230.2 -> 223.8 h with
# `attire`). (2) One place in the bank is missing: ten slots for 7M GP, 12 h at the Marauder, where 88 Ash could go (all60: 98.8 -> 87.1 h with `shed`). (3) A set of equipment for 10M GP was bought although the slots that are needed cost less: it was compared with as many slots as it frees.
# recover(p, was): the quick remedies one after the other until the plan is as long as before, for the first plan that is shown after a step
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
s = rd('planner.js')
x = "if (p[from + Math.max(n - from, less)] - p[from + Math.max(0, n - from - less)] > x.gp) { set = q; break } }"
assert s.count(x) == 1
s = s.replace(x, "if (p[n] - p[from + Math.max(0, n - from - less)] > x.gp) { set = q; break } }      // (only the slots that are asked for now count: one that is missing late in a plan was a reason to buy a set for 10M GP, where eleven slots cost 7.7M)"); wr('planner.js', s)
s = rd('search.js')
a = "  /* Herbs that were stolen for hours because the seeds do not do until the plots keep themselves up:"
assert s.count(a) == 1
new = r"""  /* A running plan that has come out longer than it was, by a trifle that the step before brought or did not bring: the quick remedies one after the other, until it is as long as before. What waits for the plots does something else meanwhile (whilst); every step is dressed for what its materials cost as well (attire);
     small things that are only used much later make room in the bank instead of ten new slots (shed); what nobody needs any more falls away (excess, vend) */
  recover(p, was, secs = 6) {
    const end = Date.now() + 1000 * secs, L = [q => this.farm === null ? q : this.whilst(q, 1.5), q => this.attire(q, 1.2), q => q.genes.some(x => x.k === 'slots') ? this.shed(q, 1.5) : q, q => this.excess(q, 0.6), q => this.vend(q, 0.5)], stat = this.recovered = [Math.round(p.T)]
    for (const f of L) { if (!(p.T > 1.002 * was + 30) || Date.now() > end) break; const q = f(p); if (q && this.score(q) < this.score(p)) p = q; stat.push(Math.round(p.T)) } return p
  }
"""
s = s.replace(a, new + a); wr('search.js', s)
