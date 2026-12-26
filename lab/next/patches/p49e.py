# p49e: a fight for food that cannot be won (any more) was taken for one that eats what it has to collect: it got another meal, 20 pieces, 40, ... 130'000 pies, for a fight that nobody survives. A lost fight says so now
import sys
p=sys.argv[1]+'/planner.js'; s=open(p,encoding='utf8').read()
a="catch (e) { if (e.kind === 'no') { e.at = st; e.sec = sec } throw e } else { if (g.fed"; assert s.count(a)==1
s=s.replace(a,"catch (e) { if (e.kind === 'no') { e.at = st; e.sec = sec; e.lost = true } throw e } else { if (g.fed")
a="&& s2.items[u[1]] >= 0.5 && this.same_ < 16) {      // it eats what it has to collect: another meal"; assert s.count(a)==1
s=s.replace(a,"&& !z.lost && s2.items[u[1]] >= 0.5 && this.same_ < 16) {      // it eats what it has to collect: another meal (lost: the fight cannot be won, no meal helps)")
open(p,'w',encoding='utf8').write(s); print('ok')
