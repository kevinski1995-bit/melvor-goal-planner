import sys
D=sys.argv[1]
p=D+'/planner.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# Denkfehler 82: the price of a GP in the plan of origin came from its blocks that end with GP only, also from a training that brings a little on the side (60'000 GP an hour before the first real block for money, where 4.6M were possible): everything that costs GP looked 76 times as dear.
# A step of 5.7 h with Minotaur tablets went for 6.7M GP that were missing, and its experience was made up for with 27 h of cooking
r("""      for (let n = 0; n < N && !c.gp[n]; n++) c.gp[n] = first || this.cg      // seconds that a GP takes at that time""",
"""      const w = this.wage(), top = w > 0 ? 1 / w : Infinity; for (let n = 0; n < N && !c.gp[n]; n++) c.gp[n] = first || this.cg; for (let n = 0; n < N && c.gp[n] > top; n++) c.gp[n] = top      // seconds that a GP takes at that time, at most what the best way to money takes that is open from the start: a training that ends with a purchase brings little""")
open(p,'w').write(s)
