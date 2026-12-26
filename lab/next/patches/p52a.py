# p52a.py <js folder>: money for a row of packs of charges: what is missing at the second pack or later already counts the packs before it (headed), and in the close mode all those behind it (makeup)
import sys; D=sys.argv[1]+'/'; p=D+'planner.js'; s=open(p).read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("if (x.k === 'glove') { let r = k + 1; while (r < g.length && g[r].k === 'glove' && g[r].i === x.i) r++; amt += (r - k - 1) * this.glovePrice(st, x.i) }      // (all packs of a row at once)",
  "if (x.k === 'glove' && !z.row) { const on = z.on ?? k; let r = on + 1; while (r < g.length && g[r].k === 'glove' && g[r].i === x.i) r++; amt += (r - on - 1) * this.glovePrice(st, x.i) }      // (all packs of a row at once: those behind the one that cannot be paid)")
r("if (!money && z.kind !== 'item' || !(B.snap.length > B.genes.length)) return; const at = B.at ||= new Map(B.genes.map((x, k) => [x, k])); let k = z.k, bill = 0; while",
  "if (!money && z.kind !== 'item' || !(B.snap.length > B.genes.length)) return; if (money) z.row = 1; const at = B.at ||= new Map(B.genes.map((x, k) => [x, k])); let k = z.k, bill = 0; while")
open(p,'w').write(s)
