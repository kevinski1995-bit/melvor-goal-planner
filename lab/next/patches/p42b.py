# p42b.py <js dir>: estimate(): the rates of a thief with what the player can wear by now (without it money and loot of thieves looked two to five times too dear)
import sys
D=sys.argv[1]; f=D+'/planner.js'; s=open(f).read()
def r(x,y,n=1):
    global s
    assert s.count(x)==n,(s.count(x),x[:80]); s=s.replace(x,y)
r("const r = { ...this.at(this.ctx(s2, a, 0, []), s2) }; R.push([a, rq, r, r.hurt > 0 ? r.need : 0])","const r = { ...this.at(this.ctx(s2, a, 0, a.kind === 'thieving' ? this.gearFor(s2, a, 0, ['gp', 0, 1]) : []), s2) }; R.push([a, rq, r, r.hurt > 0 ? r.need : 0])      // (a thief is nothing without the right clothes)")
open(f,'w').write(s); print('ok')
