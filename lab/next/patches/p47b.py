# p47b: quest (equipment and upgrades behind closed doors) is a job of strive as well, for plans of more than 20 h
import sys
f=sys.argv[1]+'/search.js'; s=open(f,encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("campaign: [3, (p, s) => this.campaign(p, s)] }\n    if (!S.jobs.size)", "campaign: [3, (p, s) => this.campaign(p, s)], quest: [2, (p, s) => p.T > 7.2e4 ? this.quest(p, s) : p] }\n    if (!S.jobs.size)")
r("['excess', 0.02], ['vend', 0.03]]) S.jobs.set(m, [g * 2, 2])", "['excess', 0.02], ['vend', 0.03], ...best.T > 7.2e4 ? [['quest', 0.015]] : []]) S.jobs.set(m, [g * 2, 2])")
open(f,'w',encoding='utf8').write(s)
