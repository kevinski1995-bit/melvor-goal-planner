# p51j: what a piece would save in a fight (lacking): where the quick choice of the outfit is clearly worse than the one the play makes, all pieces are judged by the real fight, or any piece that leads it to the right weapon seems to save hours
import sys
d=sys.argv[1]; f=d+'/search.js'; s=open(f).read()
a="has = new Set(eq), val = (l, lv_ = lv) => { const r = this.bouted(st, a, lv_, l, l.join(), this.finite, x.c || 0); return !r ? 0 : this.worth(a, r, x.u) / (1 + Math.min(1, r.need ? r.need * this.cf : 0)) }, v = val(eq); if (!(v > 0)) return"
assert s.count(a)==1
b="has = new Set(eq); let free = this.finite; const val = (l, lv_ = lv) => { const r = this.bouted(st, a, lv_, l, l.join(), free, x.c || 0); return !r ? 0 : this.worth(a, r, x.u) / (1 + Math.min(1, r.need ? r.need * this.cf : 0)) }; let v = val(eq); if (!(v > 0)) return; free = null; const own = val(eq); if (own > 1.01 * v) v = own; else free = this.finite"
s=s.replace(a,b); open(f,'w').write(s)
