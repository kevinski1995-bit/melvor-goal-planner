"""p83r (on js83u): a step that steals herbs until there are so many of them also gets what ripens on the plots meanwhile. The harvest was looked at only at the borders of the pieces a step is played in, and late in a plan such a piece lasts for hours (2 % of the time so far): 2'206 Poraxx from the
Merchant took 10 h although the nine plots bring nearly 3'000 in that time"""
import sys
D=sys.argv[1].rstrip('/')+'/'; p=D+'planner.js'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("&& a.skill === this.brewer && (this.earns(g.u) || g.h === 1 && LEARNS.test(g.u[0]))",
    "&& a.skill === this.brewer && (this.earns(g.u) || g.h === 1 && LEARNS.test(g.u[0])), ripe = this.farm !== null && u[0] === 'have' && this.leaf[u[1]] && this.farm.of.has(u[1]) && !this.apart(g) ? Math.max(600, this.farm.of.get(u[1]).at(50).s / 12) : 0")
rep("let dt = Math.max(MAXSTEP, 0.02 * (t + this.t0)); if (u[0] === 'sec') {","let dt = Math.max(MAXSTEP, 0.02 * (t + this.t0)); if (ripe && dt > ripe) dt = ripe; if (u[0] === 'sec') {")
open(p,'w').write(s); print('ok planner')
