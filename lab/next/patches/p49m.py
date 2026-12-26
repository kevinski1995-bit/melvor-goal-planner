# p49m: several plans in one list: on credit first only when the list was put together that way (more than forty goals, guides.credit); otherwise the usual first repair, and credit when that one does not work (40 things: first plan 1'886 h on credit against 1'590 to 1'700)
import sys
p=sys.argv[1]+'/search.js'; s=open(p,encoding='utf8').read()
a="if (this.guides) attempt(own, rough, 4, true)      // (several plans in one list: on credit first)"; assert s.count(a)==1
s=s.replace(a,"const G = this.guides; if (G && G.credit) attempt(own, rough, 4, true)      // (very many plans in one list, put together on credit)")
a="if (!best) attempt(free && this.span_ > 3.6e6 ? 1.5 * base : own, rough, 4)"; assert s.count(a)==1
s=s.replace(a,a+"; if (!best && G && !G.credit) attempt(own, rough, 4, true)")
a="return { lists, asks, makers, brawls, tried: new WeakMap() }"; assert s.count(a)==1
s=s.replace(a,"return { lists, asks, makers, brawls, tried: new WeakMap(), credit: false }")
open(p,'w',encoding='utf8').write(s); print('ok')
