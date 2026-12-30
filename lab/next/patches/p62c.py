# p62c.py <js folder> (after p62b): a step whose variant names tablets it never had (e: it goes on without) is a step without tablets: harness offers it the same ones again, really made this time
import sys
J=sys.argv[1]; f=J+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""  /* is block x there to train Summoning, also as a part that sells what it makes? */""","""  /* does block k name tablets and go on without them (e)? The variant that it really is, -1: it has what it names */
  bare(p, k) {
    const x = p.genes[k]; if (!x.e || !x.c || x.k !== 'do' || x.a === 'AGI') return -1; const st = p.snap[k][1], a = this.tier(st, x.a), c = a.combos && a.combos[x.c], t = p.snap[k + 1][0] - p.snap[k][0]; if (!c || !c.tabs.length || a.skill === this.SUM || !(t > 1)) return -1
    let n = 0, m = 0; const r = this.rec(st, a, x.c, this.gearFor(st, a, x.c, x.u)); if (!r) return -1; for (const y of r.neg) if (c.tabs.some(z => z[0] === r.it[y])) { n -= r.iq[y] * t; m += Math.max(0, st.items[r.it[y]] - p.snap[k + 1][1].items[r.it[y]]) } if (!(n > 0) || m > 0.3 * n) return -1
    const same = (y, z) => JSON.stringify(y) === JSON.stringify(z); return a.combos.findIndex(y => !y.tabs.length && same(y.pot, c.pot) && y.gl === c.gl && same(y.cons, c.cons)) }
  /* is block x there to train Summoning, also as a part that sells what it makes? */""")
r("""M = no.get(x), now = l.find(z => z[1] === (x.c || 0)), t0 = now ? now[0] : dur(p, k); return l.filter(([t, c]) => c !== (x.c || 0) && t0 - t > 60 && !M.has(c))""","""M = no.get(x), q = a.kind === 'combat' ? -1 : this.bare(p, k), c0 = q >= 0 ? q : x.c || 0, now = l.find(z => z[1] === c0), t0 = now ? now[0] : dur(p, k); return l.filter(([t, c]) => c !== c0 && t0 - t > 60 && !M.has(c))""")
r("""now = l.find(z => z[1] === (x.c || 0)), t0 = now ? now[0] : dur(p, k); let w = null; for (const [t, c] of l) if (c !== (x.c || 0) && t0 - t""","""q = a.kind === 'combat' ? -1 : this.bare(p, k), c0 = q >= 0 ? q : x.c || 0, now = l.find(z => z[1] === c0), t0 = now ? now[0] : dur(p, k); let w = null; for (const [t, c] of l) if (c !== c0 && t0 - t""")
open(f,'w').write(s); print('ok')
