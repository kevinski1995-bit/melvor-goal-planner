# p57r: blocks that do nothing. betimes moved purchases of what stands there already (an obstacle built again after another one had gone), the repair put in one more each time: 424 times Tree Balance in a row in the plan for all skills 80
import sys
d = sys.argv[1]
def rep(f, pairs):
    s = open(d + '/' + f, encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (f, s.count(a), a[:90])
        s = s.replace(a, b)
    open(d + '/' + f, 'w', encoding='utf8').write(s)
rep('search.js', [
 ("const x = p.genes[k]; if (x.k !== 'buy' || B[x.g].kind === 'auto') continue; const g = x.g, S = p.snap,", "const x = p.genes[k]; if (x.k !== 'buy' || B[x.g].kind === 'auto' || p.snap[k][1].own[x.g] || p.snap[k][1].bt[x.g] & 128) continue; const g = x.g, S = p.snap,"),
 ("const may = st => (st.gp >= cost || this.funds(st) >= cost) &&", "const on = st => st.own[g] || st.bt[g] & 128, may = st => !on(st) && (st.gp >= cost || this.funds(st) >= cost) &&"),      # (not before it is torn down)
 ("let i = 0; while (i < k && !(works(p.genes[i]) && long(i) > 60)) i++; if (i < k) {", "let i = 0; while (i < k && !(works(p.genes[i]) && long(i) > 60 && !on(S[i][1]))) i++; if (i < k) {"),
 ("  /* A long plan (some hundred blocks) goes on for secs seconds: single kinds of work, each in pieces of some seconds.", """  /* purchases in plan p of what stands there already: they do nothing, and every replay goes through them */
  hollow(p) { let n = 0; p.genes.forEach((x, k) => { if (x.k === 'buy' && p.snap[k] && (p.snap[k][1].own[x.g] || p.snap[k][1].bt[x.g] & 128)) n++ }); return n }
  /* A long plan (some hundred blocks) goes on for secs seconds: single kinds of work, each in pieces of some seconds."""),
 ("    for (let left = secs; left > 0.3; left = (end - Date.now()) / 1000) {\n      const was = this.score(best), t = Date.now(), l = [...S.jobs]", """    for (let left = secs; left > 0.3; left = (end - Date.now()) / 1000) {
      if (S.bare !== best) { if (this.hollow(best) > 5) { const q = this.strip(best); if (q !== best && this.score(q) < this.score(best) + 1e-3) { if (base.p === best) { best = q; base = here(q) } else best = q } } S.bare = best }
      const was = this.score(best), t = Date.now(), l = [...S.jobs]"""),
])
