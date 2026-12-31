"""p83x (on js84b): upfront in a plan of more than 700 blocks: the slots of the later plan were bought more cleverly just before (slimmer), so not again after each of its turns (4 of 12 s)"""
import sys
D=sys.argv[1].rstrip('/')+'/'; p=D+'search.js'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("  upfront(p, secs = 3, share = 0.1) {\n","""  upfront(p, secs = 3, share = 0.1) { const slims = this.slims; if (p.genes.length > 700) this.slims = false; try { return this.upfront_(p, secs, share) } finally { this.slims = slims } }
  upfront_(p, secs, share) {
""")
open(p,'w').write(s); print('ok search')
