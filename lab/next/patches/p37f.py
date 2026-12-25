# p37f: restyle also for goals with one combat skill or none, when the plan fights in two styles for more than 1 % of its time each (Strength 99 trains Attack on the way)
import sys
D=sys.argv[1]; f=f'/tmp/m17/{D}/search.js' if '/' not in D else D+'/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("  /* is it worth looking at the order? Goals with two or more of these skills */\n  stylish() { const M = this.stances(), l = this.goal.xp; return l.filter(z => M[z[0]]).length > 1 }\n",
"""  /* is it worth looking at the order? Goals with two or more of these skills, or a plan that fights for two of them for more than 1 % of its time each (Strength 99 trains Attack on the way) */
  stylish(p = null) {
    const M = this.stances(), t = {}; if (this.goal.xp.filter(z => M[z[0]]).length > 1) return true; if (!p || !p.snap || p.snap.length <= p.genes.length) return false
    p.genes.forEach((x, k) => { const s = x.k === 'do' && x.a !== 'AGI' ? this.styleof(x) : -1; if (M[s]) t[s] = (t[s] || 0) + p.snap[k + 1][0] - p.snap[k][0] }); return Object.values(t).filter(d => d > 0.01 * p.T).length > 1
  }
""")
rep("todo: [...this.stylish() ? ['style'] : [], 'zeal',","todo: ['style', 'zeal',")
rep("...this.stylish() ? [['style', 0.03]] : []","...this.stylish(best) ? [['style', 0.03]] : []")
rep("...few ? [...this.stylish() ? ['style'] : [], 'zeal',","...few ? [...this.stylish(best) ? ['style'] : [], 'zeal',")
rep("...!few && this.stylish() ? ['style'] : []","...!few && this.stylish(best) ? ['style'] : []")
rep("...this.stylish() ? { style: [8,","...this.stylish(best) ? { style: [8,")
assert 'this.stylish()' not in s
open(f,'w').write(s)
