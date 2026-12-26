# p47c: route knows what lies in packs and chests that are bought (the elemental chests: rings and amulets for 100 shards a try)
import sys
f=sys.argv[1]+'/search.js'; s=open(f,encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("const u = this.unit(i); if (u < 1e15 && !(best && best.cost <= u * n)) {", "for (const [j, l] of this.packs) for (const [z, x] of l) if (z === i && x > 0) { const w = this.route(p, W, k, gpc, j, Math.ceil(n / x - 1e-9), memo, deep + 1, S); if (w && (!best || w.cost < best.cost)) best = { cost: w.cost, steps: w.steps.slice() } }      // (what a chest holds)\n    const u = this.unit(i); if (u < 1e15 && !(best && best.cost <= u * n)) {")
open(f,'w',encoding='utf8').write(s)
