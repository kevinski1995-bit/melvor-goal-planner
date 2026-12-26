# p49g: a list put together from the plans of several goals is played on credit first and then repaired with the real prices of that play (close mode): quicker and shorter than the first repair from the prices of the start. The guides (which plan makes what) end with the refit
import sys
p=sys.argv[1]+'/search.js'; s=open(p,encoding='utf8').read()
a="const attempt = (l, fresh, temp) => {"; assert s.count(a)==1
s=s.replace(a,"const attempt = (l, fresh, temp, credit = false) => {")
a="let p = this.plan([...head, ...rest].map(x => ({ ...x }))); if (log.length > 2)"; assert s.count(a)==1
s=s.replace(a,"let p = credit && this.loan([...head, ...rest].map(x => ({ ...x })), 3000) || this.plan([...head, ...rest].map(x => ({ ...x }))); if (log.length > 2)")
a="Math.max(1500, 3 * p.genes.length), fresh);"; assert s.count(a)==1
s=s.replace(a,"Math.max(1500, 3 * p.genes.length), p.from ? false : fresh);")
a="attempt(free && this.span_ > 3.6e6 ? 1.5 * base : own, rough, 4)"; assert s.count(a)==1
s=s.replace(a,"if (this.guides) attempt(own, rough, 4, true)      // (several plans in one list: on credit first)\n    if (!best) attempt(free && this.span_ > 3.6e6 ? 1.5 * base : own, rough, 4)")
a="return best && this.excess(best, Math.min(10, 0.12 * secs))"; assert s.count(a)==1
s=s.replace(a,"this.guides = null; return best && this.excess(best, Math.min(10, 0.12 * secs))")
open(p,'w',encoding='utf8').write(s); print('ok')
