# p52b.py <js folder>: slots that are bought early can be looked for over the whole plan (roomy with more hours): more than five purchases then
import sys; D=sys.argv[1]+'/'; p=D+'search.js'; s=open(p).read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("for (let turn = 0, k = 0; turn < 5 && Date.now() < end; turn++) {\n      const g = p.genes, N = g.length; for (; k < N && p.snap[k][0] < near; k++) {", "for (let turn = 0, k = 0; turn < (hours > 48 ? 60 : 5) && Date.now() < end; turn++) {\n      const g = p.genes, N = g.length; for (; k < N && p.snap[k][0] < near; k++) {")
open(p,'w').write(s)
