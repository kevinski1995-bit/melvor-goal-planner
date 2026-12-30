#!/usr/bin/env python3
"""p74f.py <core folder>: (after p74d) the price of a thing with several recipes that differ in one ingredient, when one search brings several of those ingredients at once (Devil: Topaz, Sapphire, Ruby, Emerald or Diamond, all of them fall
off while mining): until now the cheapest single recipe counted, three to four times too much for the gems. MIX=1: prices of the mixture in estimate(); MED=1: a move that puts tablets into a step mixes the recipes before it is judged"""
import sys,os
P=sys.argv[1]; f=P+'/planner.js'; s=open(f).read(); MX=os.environ.get('MIX','1'); MD=os.environ.get('MED','1')
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
if MX=='1':
    r("    let hot = true; for (let rnd = 0; rnd < 14 && (hot || rnd < 6); rnd++) {\n","    const mix = this.mixtures(rows)\n    let hot = true; for (let rnd = 0; rnd < 14 && (hot || rnd < 6); rnd++) {\n")
    r("if (z.a5) { const w = (1 + inp) * (1 + (ul + ma) / 3600); for (const y of z.q5)","if (z.a5) { const w = z.w = (1 + inp) * (1 + (ul + ma) / 3600); for (const y of z.q5)")
    r("      if (rnd === 5) teams(); for (const [l, x, r, nd, , , no] of team)","""      for (const m of mix) {      // (m: item, recipes [row, the thing that differs, how much of it a second, how many come out], searches [row, [recipe, how much a second] ..])
        let c = BIG, b = -1; for (const [z, l] of m.gat) { if (!(z.w > 0) || z.w > 1e15) continue; let y = 0, top = 0, n = -1; for (const [k, q] of l) { const x = q / m.rec[k][2]; if (m.rec[k][0].w > 0 && m.rec[k][0].w < 1e15) { y += x; if (x > top) { top = x; n = k } } } if (y > 0 && z.w / y < c) { c = z.w / y; b = n } }
        if (b < 0) continue; const [z, j, v, q] = m.rec[b], I = z.inn; let inp = z.pay * cg, own = 0; for (let n = 0; n < I.length; n += 2) { const i = I[n], x = I[n + 1] * Math.min(ci[i], mat[i] ? mat[i] * cg : BIG); if (i === j) own = x; else inp += x } if (!(c < own)) continue
        const w = z.w * (1 + inp + c) / (1 + inp + own) / q; if (w < m.w) { m.w = w; m.b = z.a; m.v = (1 + inp + c) / q } less(m.i, w)
      }
      if (rnd === 5) teams(); for (const [l, x, r, nd, , , no] of team)""")
    r("    { const now = new Map(), later = new Map(); for (const [l, x, r, nd, a, c, no, all] of team) {","    for (const m of mix) if (m.b) for (const z of S.item.get(m.i) || []) if (z[0] === m.b && m.v < z[1]) z[1] = m.v\n    { const now = new Map(), later = new Map(); for (const [l, x, r, nd, a, c, no, all] of team) {")
    r("  /* the fights of estimate() by tier list,","""  /* What has several recipes that differ in one thing (Devil: a gem of five kinds) while one search brings several of these things at once: the price is that of the mixture, not of the cheapest recipe alone. rows: the sources of estimate() */
  mixtures(rows) {
    let K = this.blends_; if (!K) {
      K = this.blends_ = new Map(); const by = new Map(); for (const a of this.T.acts) if (a.kind === 'artisan' && a.key && this.T.tiers[a.key] && a.out && a.out.length && a.inp && a.inp.length) { const i = a.out[0][0]; if (!by.has(i)) by.set(i, []); by.get(i).push(a) }
      for (const [i, l] of by) { if (l.length < 2) continue; const all = l.map(a => a.inp.map(q => q[0])), own = all.map(x => x.filter(j => !all.every(y => y.includes(j)))); if (own.every(x => x.length === 1)) K.set(i, new Map(l.map((a, n) => [a.key, own[n][0]]))) }
    }
    const o = []; for (const [i, l] of K) {
      const rec = [], at = new Map(); for (const z of rows) { if (z.a5) continue; const j = l.get(z.a.key); if (j === undefined || at.has(j)) continue; const I = z.inn, O = z.out; let v = 0, q = 0; for (let n = 0; n < I.length; n += 2) if (I[n] === j) v += I[n + 1]; for (let n = 0; n < O.length; n += 2) if (O[n] === i) q = Math.max(q, O[n + 1]); if (v > 0 && q > 0) { at.set(j, rec.length); rec.push([z, j, v, q]) } } if (rec.length < 2) continue
      const gat = []; for (const z of rows) { if (z.a.kind === 'artisan' && !z.a5) continue; const g = []; if (z.a5) { for (const y of z.q5) if (at.has(y[0])) g.push([at.get(y[0]), y[1]]) } else { const O = z.out; for (let n = 0; n < O.length; n += 2) if (at.has(O[n])) g.push([at.get(O[n]), O[n + 1]]) } if (g.length > 1) gat.push([z, g]) } if (gat.length) o.push({ i, rec, gat, w: BIG, v: BIG, b: null })
    } return o
  }
  /* the fights of estimate() by tier list,""")
    c=P+'/core.js'; t=open(c).read(); a="this.gems_ ="; assert t.count(a)<=1; k="this.asked_ = this.slims ="; assert t.count(k)==1; t=t.replace(k,"this.asked_ = this.blends_ = this.slims ="); open(c,'w').write(t)
open(f,'w').write(s)
if MD=='1':
    f=P+'/search.js'; s=open(f).read()
    r("ok = this.repair(q, (won || p).T + room, k, 60); if (ok && room) q = this.lessen(q) || q } finally { this.bold = false }","ok = this.repair(q, (won || p).T + room, k, 60); if (ok && room) q = this.lessen(q) || q; if (ok && this.blended(x, c)) q = this.medley(q, Date.now() + 300) } finally { this.bold = false }")
    r("if (ok) { const y = this.amends(this.lessen(q) || q, p, big);","if (ok) { let y = this.lessen(q) || q; if (this.blended(x, c)) y = this.medley(y, Date.now() + 600); y = this.amends(y, p, big);")
    r("  /* What has several recipes (Devil: of Topaz,","""  /* step x with variant c uses up tablets that have several recipes with one search for all of them (medley) */
  blended(x, c) { const K = this.blends_, a = this.act(x.a), l = a.kind === 'combat' ? (this.vars[c].fam || []).map(f => this.T.cfam[f].i) : a.combos && a.combos[c] ? a.combos[c].tabs.map(z => z[0]) : []; return !!K && l.some(i => K.has(i)) }
  /* What has several recipes (Devil: of Topaz,""")
    open(f,'w').write(s)
print('p74f',P,'MIX',MX,'MED',MD)
