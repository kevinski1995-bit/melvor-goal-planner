# p32c.py <js folder>: what a chain of doles saves is worked out more strictly: material counts only as far as steps that gather it for use were before it (tablets that are left over from training Summoning cost nothing), and all the pool XP the chain takes costs what it takes to fill it, not only what has to be filled on purpose: the others would have got it
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
r("mat += c * Math.min(q, l.reduce((s, n) => n < k ? s + S[n + 1][1].items[j] - S[n][1].items[j] : s, 0))","mat += c * Math.min(q, l.reduce((s, n) => n < k && (g[n].k !== 'do' || g[n].u[0] === 'have' && g[n].u[1] === j) ? s + S[n + 1][1].items[j] - S[n][1].items[j] : s, 0))")
r("let T = 0, F = 0, P = this.above(st, s), z = y;","let T = 0, F = 0, sum = 0, P = this.above(st, s), z = y;")
r("F += need; T += t;","F += need; sum += Math.min(top, e); T += t;")
r("gain = (d + mat) * (1 - f) - F * fill[0];","gain = (d + mat) * (1 - f) - Math.max(F, sum) * fill[0];")
open(f,'w').write(s)
