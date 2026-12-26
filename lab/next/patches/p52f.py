import sys
d=sys.argv[1]; p=d+'/core.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("  demand() {\n", "  demand(goal = null) {      // goal: four trimmed legs are asked for, so the four plain ones they are made of are no duplicates\n")
r("    const own = n.slice(); for (let k = 0; k < 12; k++) {", "    for (const [i, q] of goal && goal.items || []) n[i] = Math.max(n[i], q)\n    const own = n.slice(); for (let k = 0; k < 12; k++) {")
r("this.enough = this.demand();","this.enough = this.demand(goal);")
open(p,'w').write(s)
