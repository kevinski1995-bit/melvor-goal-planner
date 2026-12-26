# p53d: grind for plans that were put together from several stored ones (merged) or cut out of the plan for all skills (beyond): what gains the most per second comes first, a kind that has just gained a lot goes on at once, cutback as a kind of its own
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:60]); s=s.replace(a,b)
r("  cutback(p, secs, least = 0.01) {\n    const end = Date.now() + 1000 * secs, tried = new Set(); while", "  cutback(p, secs, least = 0.01, tried = new Set()) {\n    const end = Date.now() + 1000 * secs; while")
r("first: [...this.beyond ? ['excess', 'forgo', 'omit', 'forgo', 'omit'] : [], 'defer', ...this.T.step ? ['clearing'] : [], ", "first: [...this.beyond ? ['forgo', 'cutback', 'excess', 'forgo'] : [], 'defer', ...this.T.step ? ['clearing'] : [], ...this.merged ? [...this.stylish(best) ? ['style'] : [], 'excess', 'cutback', 'outset', 'armour', 'ration', 'rival', 'zeal', 'excess', 'quest', 'forgo', 'early'] : [], ")
r("banks: [8, (p, s) => this.banks(p, s)], shed:", "banks: [8, (p, s) => this.banks(p, s)], ...this.merged || this.beyond ? { cutback: [8, (p, s) => this.cutback(p, s, 0.002, S.cuts ||= new Set())] } : {}, shed:")
# a kind that gained far more per second than the last ones did on average, and was not through yet, goes on at once (three times in a row at most)
r("S.rest && S.good && S.pure < 60 ? 'forgo' : null\n", "S.rest && S.good && S.pure < 60 ? 'forgo' : null; if (!m && S.again && J[S.again]) m = S.again\n")
r("e = S.jobs.get(m) || [0, 1], gain = w < was - 1e-6 ? Math.log(was / w) : 0, c = S.count[m] ||= [0, 0, 0]; S.n++\n", "e = S.jobs.get(m) || [0, 1], gain = w < was - 1e-6 ? Math.log(was / w) : 0, c = S.count[m] ||= [0, 0, 0]; S.n++; { const g = gain / Math.max(0.5, u); S.row = S.last === m ? (S.row || 0) + 1 : 1; S.last = m; S.again = m !== 'clearing' && m !== 'defer' && m !== 'afresh' && u > 0.7 * d && g > 1e-4 && g > 1.5 * (S.pace || 0) && S.row < 4 ? m : null; S.pace = 0.8 * (S.pace || 0) + 0.2 * g }\n")
open(f,'w').write(s); print('ok')
