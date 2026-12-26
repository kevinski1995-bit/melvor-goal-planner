# p49i: a goal that is a potion of a lower tier than the recipe gives by now: it is made where the recipe still gave it (bygone), not bought as an upgrade of one still lower that cannot be made any more either (asked for and dropped for ever)
import sys
p=sys.argv[1]+'/planner.js'; s=open(p,encoding='utf8').read()
a="for (const [i, q] of G.items) if (st.items[i] < q - 1e-6) { kind = 'item'; what = i; amt = q - st.items[i]; hit = true; break }"; assert s.count(a)==1
s=s.replace(a,"for (const [i, q] of G.items) if (st.items[i] < q - 1e-6) { kind = 'item'; what = i; amt = q - st.items[i]; hit = true; break }\n      if (hit && this.brew(st, what) >= 0) { g.splice(k, 0, { k: 'do', a: this.brews.get(what)[0], c: 0, u: ['have', what, st.items[what] + amt], p: 1 }); const j = this.bygone(pl, k, g[k], amt); if (j >= 0) return j; g.splice(k, 1) }")
a="y = g[k + 1], G = pl.gonem_ ||= new Map(), t = (G.get(y) || 0) + 1;"; assert s.count(a)==1
s=s.replace(a,"y = g[k + 1] || i, G = pl.gonem_ ||= new Map(), t = (G.get(y) || 0) + 1;")
a="if (this.shop.has(i)) { const c = [[this.recipe(st, i, amt), 0]];"; assert s.count(a)==1
s=s.replace(a,"if (this.shop.has(i) && !(a && this.shop.get(i)[4].some(([j, q]) => st.items[j] < q * amt && this.brew(st, j) >= 0))) { const c = [[this.recipe(st, i, amt), 0]];")
open(p,'w',encoding='utf8').write(s); print('ok')
