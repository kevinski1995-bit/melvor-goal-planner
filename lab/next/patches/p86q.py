#!/usr/bin/env python3
"""p86q.py <js folder>: Denkfehler 73: a slayer step takes the monsters with the most experience, how many coins they bring hardly counts: after a tiny change (a pet) it takes others, 0.3 h quicker in 10 h, with a third of the coins. What was bought with them (packs of food and runes) fell away or was earned with hours of tasks for coins.
Where slayer coins are missing, a slayer step before it that brings enough of them with other monsters for hardly any more time is changed (coined)"""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('planner.js',[
("    if (kind === 'item' && what === T.coins && g[k] && g[k].k === 'item' && (g[k].s ||",
 "    if (kind === 'item' && what === T.coins && g[k] && !own) { const y = this.coined(pl, k, st, amt); if (y >= 0) return y }\n    if (kind === 'item' && what === T.coins && g[k] && g[k].k === 'item' && (g[k].s ||"),
("const id = x => x.a + '|' + x.c + '|' + x.u[0] + '|' + x.u[1]; let gone = null","const id = x => x.a + '|' + (x.a.startsWith('tasks:') ? '' : x.c) + '|' + x.u[0] + '|' + x.u[1]; let gone = null"),      # (other monsters in the same step: it eats what it ate before)
("  /* Block x of a plan that is made over lacks amt of item i (t seconds to get it), and most of what it uses up is there.",
 """  /* Slayer coins are missing at block k: a slayer step before it may bring more of them with other monsters, for hardly any more time. The cheapest of these ways, if it takes less than half of what the coins cost otherwise. Returns the block that was changed, or -1 */
  coined(pl, k, st, amt) {
    const T = this.T, g = pl.genes, dear = this.now(st, T.coins, amt); if (!(dear > 900)) return -1; let best = 0.5 * dear - 60, at = -1, to = 0
    for (let j = k - 1, n = 0; j >= (this.floor || 0) && n < 12; j--) {
      const x = g[j]; if (x.k !== 'do' || x.e && x.fed || x.u[0] === 'sec' || x.u[0] === 'have' && x.u[1] === T.coins) continue; const a = x.a === 'AGI' ? null : this.act(x.a); if (!a || a.tasks === undefined || !pl.snap[j + 1]) continue
      const s = pl.snap[j][1], D = pl.snap[j + 1][0] - pl.snap[j][0], v = this.vars[x.c || 0]; if (!(D > 300)) continue; n++; const eq = this.worn(s), look = c => { const r = this.fight(s, a, undefined, eq, undefined, null, c); return typeof r === 'string' ? null : [this.item(r, T.coins), this.worth(a, r, x.u), r] }, r0 = look(x.c || 0); if (!r0 || !(r0[1] > 0)) continue
      for (const acc of [0, 1, 2, 3, 4, 5, -12, -15, -20, -1]) { if (acc === v.acc) continue; const c = this.vary(v, { acc }), r = look(c); if (!r || !(r[1] > 0)) continue; const d = D * r0[1] / r[1], more = r[0] * d - r0[0] * D; if (!(more > 0.3 * amt)) continue; let cost = Math.max(0, d - D) + Math.max(0, 1 - more / amt) * dear; if (cost < best) for (const z of r[2].neg) { const i = r[2].it[z], q = -r[2].iq[z] * d + Math.min(0, this.item(r0[2], i)) * D - st.items[i]; if (q > 0) cost += this.now(st, i, q) } if (cost < best) { best = cost; at = j; to = c } }
    } if (at < 0) return -1; g[at] = { ...g[at], c: to }; return at
  }
  /* Block x of a plan that is made over lacks amt of item i (t seconds to get it), and most of what it uses up is there."""),
])
print('p86q ok')
