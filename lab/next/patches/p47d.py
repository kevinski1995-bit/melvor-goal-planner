# p47d: remade (everything that brings one thing, or all of some hours, is taken out and planned anew on credit) is a job of strive as well
import sys
f=sys.argv[1]+'/search.js'; s=open(f,encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("quest: [2, (p, s) => p.T > 7.2e4 ? this.quest(p, s) : p] }", "quest: [2, (p, s) => p.T > 7.2e4 ? this.quest(p, s) : p], remade: [1.5, (p, s) => this.remade(p, s)] }")
r("['excess', 0.02], ['vend', 0.03], ...best.T > 7.2e4", "['excess', 0.02], ['vend', 0.03], ['remade', 0.03], ...best.T > 7.2e4")
open(f,'w',encoding='utf8').write(s)
