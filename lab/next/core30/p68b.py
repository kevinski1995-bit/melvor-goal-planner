# p68b.py <js folder> (after p68a): a long plan is told by its steps, not by its purchases: without a block for every pair of gloves the plans of the player had only 130 blocks, and the moves for long plans were never tried
import sys
d=sys.argv[1]
def patch(n,l):
    f=d+'/'+n; s=open(f).read()
    for a,b in l:
        assert s.count(a)==1,(n,s.count(a),a[:90]); s=s.replace(a,b)
    open(f,'w').write(s)
patch('search.js',[("  lengthy(p) { return p.T > 360000 && p.genes.length > 150 }","  lengthy(p) { return p.T > 360000 && (p.genes.length > 150 || p.genes.length > 60 && p.genes.reduce((n, x) => n + (x.k === 'do' ? 1 : 0), 0) > 60) }")])
print('ok')
