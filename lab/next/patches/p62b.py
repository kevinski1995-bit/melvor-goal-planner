# p62b.py <js folder> (after p60o): a part of the training for Summoning that sells what it makes (["sec", 1, seconds, "xp", Summoning]) is training on purpose as well: harness and drilled see it, and serves lets it end with the experience when its money is never needed
import sys
J=sys.argv[1]; f=J+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""if (x.k === 'do' && x.u[0] === 'xp' && x.u[1] === this.SUM) t += p.snap[k + 1][0] - p.snap[k][0] }); return t / p.T }""","""if (this.rehearses(x)) t += p.snap[k + 1][0] - p.snap[k][0] }); return t / p.T }
  /* is block x there to train Summoning, also as a part that sells what it makes? */
  rehearses(x) { const u = x.u; return x.k === 'do' && (u[0] === 'xp' && u[1] === this.SUM || u[0] === 'sec' && u[3] === 'xp' && u[4] === this.SUM) }""")
r("""mine = x => x.k === 'do' && x.u[0] === 'xp' && x.u[1] === SM, spent""","""mine = x => this.rehearses(x), spent""")
r("""p.genes.findIndex(x => mine(x) && x.u[2] >= top - 1)""","""p.genes.findIndex(x => mine(x) && x.u[0] === 'xp' && x.u[2] >= top - 1)""")
r("""no.add(x); const s = this.act(x.a).skill, a = p.snap[k]""","""no.add(x); const s = u[0] === 'sec' && u[3] === 'xp' ? u[4] : this.act(x.a).skill, a = p.snap[k]""")
open(f,'w').write(s); print('ok')
s=open(f).read()
# the line with the training at the end: also when only parts of it (that sell) stand before other long steps, and when no step for the last level is left
r("""      const top = this.gXp[SM], k = !B && top > 0 ? p.genes.findIndex(x => mine(x) && x.u[0] === 'xp' && x.u[2] >= top - 1) : -1; if (k >= 0 && p.genes.slice(k + 1).some((x, n) => x.k === 'do' && dur(p, k + 1 + n) > 600)) { const q = this.clone(p), f = p.genes.findIndex((x, n) => mine(x) && dur(p, n) > 600), l = long ? q.genes.filter((x, n) => n !== k && mine(x) && dur(p, n) > 600) : []; q.genes.push(...q.genes.splice(k, 1)); q.genes = q.genes.filter(x => !l.includes(x)); if (this.repair(q, p.T * 1.12, l.length ? Math.min(f, k) : k, l.length ? 300 : 60)) {""",
"""      const top = this.gXp[SM], k = !B && top > 0 ? p.genes.findIndex(x => mine(x) && x.u[0] === 'xp' && x.u[2] >= top - 1) : -1, f = !B && top > 0 && (long || k >= 0) ? long ? p.genes.findIndex((x, n) => mine(x) && dur(p, n) > 600) : k : -1; if (f >= 0 && p.genes.slice(f + 1).some((x, n) => x.k === 'do' && !(long && mine(x)) && dur(p, f + 1 + n) > 600)) { const q = this.clone(p), l = long ? p.genes.filter((x, n) => n !== k && mine(x) && dur(p, n) > 600) : [], w = k >= 0 ? p.genes[k] : l.reduce((a, x) => dur(p, p.genes.indexOf(x)) > dur(p, p.genes.indexOf(a)) ? x : a, l[0]), z = k >= 0 ? w : { ...w, u: ['xp', SM, top], e: undefined, h: undefined }; q.genes = p.genes.filter(x => x !== w && !l.includes(x)); q.genes.push(z); if (this.repair(q, p.T * 1.12, l.length ? k >= 0 ? Math.min(f, k) : f : k, l.length ? 300 : 60)) {""")
open(f,'w').write(s); print('ok2')
