# p67e.py <js folder> (after p67d): charges of gloves that lie there are worth as much as new ones: a step for money goes without them although it takes a minute longer
import sys
d=sys.argv[1]
def patch(n,l):
    f=d+'/'+n; s=open(f).read()
    for a,b in l:
        assert s.count(a)==1,(n,s.count(a),a[:90]); s=s.replace(a,b)
    open(f,'w').write(s)
patch('search.js',[("if (B.length) { for (const [k] of B) D.add(p.genes[k]); q = less(p, B, 60); if (!q && B.length > 1) for (const z of B.sort(L).slice(0, 3)) if (q = less(p, [z], 60)) break; if (q) p = q }",
"""if (B.length) {      // (60 s and what the charges are worth that they use up)
      const may = l => 60 + Math.min(900, l.reduce((s, [k, i]) => s + Math.max(0, p.snap[k][1].items[i] - p.snap[k + 1][1].items[i]) * this.glovePrice(p.snap[k][1], i) / this.glove.get(i)[2] * this.cg, 0)); for (const [k] of B) D.add(p.genes[k]); q = less(p, B, may(B)); if (!q && B.length > 1) for (const z of B.sort(L).slice(0, 3)) if (q = less(p, [z], may([z]))) break; if (q) p = q }""")])
print('ok')
