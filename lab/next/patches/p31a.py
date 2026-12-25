# p31a.py <js folder>: clearing: the small gathering steps of the first hours of a long plan in a running game all out at once, the rest on credit, repaired (all_99m began with 15 of them: shrimps, ore, bronze knives for a fight that gives meat .., made for a new character)
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
m='''  /* The small steps of the first hours that gather something, all of them out at once; the rest is played on credit (loan) and repaired, so that what is really needed comes back where it is needed, in one go with what is made there anyway. A plan that was stored for a new character starts with a dozen of them (shrimps, ore,
     knives for a fight that gives meat ..). Each one hangs on the next, so single moves (defer) find nothing. The player sees these hours first: a step less may cost half of what a small step for much later counts (mess) */
  clearing(p, hours = 48, small = 1800) {
    const crumbs = q => q.genes.map((x, k) => k).filter(k => { const x = q.genes[k], S = q.snap; if (x.k !== 'do' || x.a === 'AGI' || x.u[0] !== 'have' || x.pin || !(S[k][0] < 3600 * hours)) return false; const d = S[k + 1][0] - S[k][0]; return d > 1 && d < small && !this.isgear(x.u[1]) && !/^(cleared|tasks|kills|pet|upgrade):/.test(this.T.items[x.u[1]]) && !this.gItem[x.u[1]] })
    const w = crumbs(p), all = q => q.T + (this.loot < Infinity ? this.regain(q) : 0), stat = this.dusted = { from: p.T, steps: w.length }; if (w.length < 4) return p; const cut = new Set(w), over = this.fresh_, temp = this.temp, due = this.due, most = 0.5 * this.mess(p); let z = null; this.fresh_ = true; this.temp = 16; if (due) this.due = Math.max(due, Date.now() + 60000)      // (one long repair, or nothing)
    try { z = this.loan(p.genes.filter((_, k) => !cut.has(k)), 1500, p, w[0]); if (z && !this.repair(z, 1.003 * p.T + 2 * most * w.length + 7200, w[0], 30 + 6 * w.length)) z = null } finally { this.fresh_ = over; this.temp = temp; this.due = due } if (!z) return p; const n = w.length - crumbs(z).length; stat.to = z.T; stat.left = w.length - n; return n > 0 && all(z) < all(p) + most * n ? z : p
  }
'''
a="  /* The first hours of a long plan searched on their own, the state at their end valued by gauge:"
r(a,m+a)
r("S = this.mill ||= { jobs: new Map(), vain: new Map(), out: new Map(), first: ['defer', ...few ?","S = this.mill ||= { jobs: new Map(), vain: new Map(), out: new Map(), first: ['defer', ...this.T.step ? ['clearing'] : [], ...few ?")
r("defer: [10, (p, s) => this.defer(p, s)],","defer: [10, (p, s) => this.defer(p, s)], clearing: [20, p => this.clearing(p)],")
r("for (const m of Object.keys(J)) if (m !== 'outset' && m !== 'afresh' && !S.jobs.has(m))","for (const m of Object.keys(J)) if (m !== 'outset' && m !== 'clearing' && m !== 'afresh' && !S.jobs.has(m))")
r("if (x === 'outset' || l.some(y => y[0] === x)) m = x }","if (x === 'outset' || x === 'clearing' || l.some(y => y[0] === x)) m = x }")
r("if (m === 'bounded') { if (p !== best) { best = p; c[2] += 1e-9 } }","if (m === 'bounded') { if (p !== best) { best = p; c[2] += 1e-9 } } else if (m === 'clearing') { if (p !== best) { best = p; base = here(p); S.debt = 0; this.led = true } }")
r("if (!gain && (m === 'forgo' ? !S.rest : m !== 'anneal' && m !== 'front' && m !== 'outset' && m !== 'afresh' && u < 0.8 * d))","if (!gain && (m === 'forgo' ? !S.rest : m !== 'anneal' && m !== 'front' && m !== 'outset' && m !== 'clearing' && m !== 'afresh' && u < 0.8 * d))")
open(f,'w').write(s)
