import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
def rep(a,b,n=1):
    global s; c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)
rep("  justly(pl, st, l, y, per, u) {", "  justly(pl, st, l, y, per, u, own = u[0] === 'gp') {      // own: what works for money may only use up what was made for it")
rep("const x = q - Math.max(0, st.items[i] - (held.get(i) || 0)); if (x > 1e-6) c += this.lately(", "const x = q - Math.max(0, st.items[i] - (own && this.enough[i] === Infinity ? st.hold[i] : 0) - (held.get(i) || 0)); if (x > 1e-6) c += this.lately(")
rep("(a, r) => this.item(r, i), ['have', i, 1]); const a = l.length", "(a, r) => this.item(r, i), ['have', i, 1], own); const a = l.length")
open(f,'w').write(s)
