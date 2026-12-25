# p37j: restyle and rival turn timed fights into fights until an XP only where those take more than 0.2 % of the plan (the repair for that took 7 to 14 s of the 8 s that restyle has on a plan of 5'800 h, for 0.3 h of fights)
import sys
D=sys.argv[1]; f=f'/tmp/m17/{D}/search.js' if '/' not in D else D+'/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("  bouts(p) {\n","  bouts(p, share = 0) {      // share: only when they take more than that part of the plan\n    if (share && !(p.genes.reduce((t, x, k) => t + (x.k === 'do' && x.u[0] === 'sec' && x.u[1] !== 1 && x.a !== 'AGI' && this.act(x.a).kind === 'combat' ? p.snap[k + 1][0] - p.snap[k][0] : 0), 0) > share * p.T)) return p\n")
rep("const own = p; p = this.bouts(p) ","const own = p; p = this.bouts(p, 0.002) ")
rep("      p = this.bouts(p)\n","      p = this.bouts(p, 0.002)\n")
open(f,'w').write(s)
