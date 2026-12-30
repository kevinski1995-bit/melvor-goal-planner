# p69b.py <js folder>: when the training for Summoning goes to the end (harness, cleft), what asks for a level that only this training brings (the Summoning Skillcape: 99) must not stay where it was: the repair trained to 99 in front of it, 107 hours before the 100 hours of Firemaking that bring most of it with Devil tablets
import sys
d=sys.argv[1]
f=d+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("  cleft(p, secs = 2) {","""  /* the blocks l without purchases that ask for more than xp in Summoning (its cape); those that are a goal come at the end */
  aloft(l, xp) {
    const SM = this.SUM, G = this.goal, high = x => { const q = x.k === 'buy' ? this.T.boosts[x.g].reqs : x.k === 'item' ? this.shop.get(x.i)?.[3] : null; return !!q && q.some(z => z[0] === 0 && z[1] === SM && z[2] > xp) }, H = l.filter(high); if (!H.length) return l
    return [...l.filter(x => !H.includes(x)), ...H.filter(x => x.k === 'item' ? this.gItem[x.i] : (G.own || []).includes(x.g) || (G.buy || []).includes(x.g))]
  }
  cleft(p, secs = 2) {""")
r("as(this.gXp[SM])]; const k0 = p.genes.findIndex((x, k) => q.genes[k] !== x), bold = this.bold;","as(this.gXp[SM])]; q.genes = this.aloft(q.genes, Math.max(b ? b[0] : 0, S[W[0]][1].xp[SM])); const k0 = p.genes.findIndex((x, k) => q.genes[k] !== x), bold = this.bold;")
r("q.genes = p.genes.filter(x => x !== w && !l.includes(x)); q.genes.push(z); if (this.repair(q, p.T * 1.12,","q.genes = p.genes.filter(x => x !== w && !l.includes(x)); q.genes.push(z); q.genes = this.aloft(q.genes, p.snap[f][1].xp[SM]); if (this.repair(q, p.T * 1.12,")
open(f,'w').write(s); print('ok')
