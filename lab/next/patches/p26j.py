# p26j.py <js dir with p26i>: makeroom: what is made once more has to be cheap for every place that counts on it, and be made behind it
import sys
D=sys.argv[1]
s=open(D+'/planner.js').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
sub("for (const [i, need, q] of l) if (made.has(i)) { lack -= q; made.set(i, Math.max(made.get(i), need)) }", "for (const [i, need, q] of l) if (made.has(i)) { const [w, , u] = way(i, k, need); if (w * need < 900 && u > k) { lack -= q; made.set(i, Math.max(made.get(i), need)) } }")
open(D+'/planner.js','w').write(s)
