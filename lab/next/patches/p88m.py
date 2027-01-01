"""p88m (Denkfehler 108): an Amulet of Fishing found on the way made the rest of a plan 9 h longer (Summoning 99 and Woodcutting 99: 87.1 instead of 78.1 h). A step that is only there for Summoning gets its experience by the time, so a
quicker action brings no more of it, but uses up 23 % more tablets; and for what was missing the repair went over to another fish by its list price (76 h for the rest, where it really takes 126 h and the own way 80 h), although the missing tablets cost 2.7 h.
1. w: 4, a fifth way to dress a step: the rate first, then what uses up least; a step of a plan that is made over that lacks a material is dressed like that, if the rate stays and no later block misses what it brings besides (unhurried).
2. What another way to the same result takes is reckoned with the rates of that moment (waycost), no longer with the list prices."""
import sys
J=sys.argv[1]; p=J+'/planner.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("     3 = the rate first, and what is left free takes what saves materials or brings something on the side.","     3 = the rate first, and what is left free takes what saves materials or brings something on the side, 4 = the rate first, then what uses up least (experience from tablets comes by the time: what only makes the action quicker is no help).")
r("w = w > 1 ? 1 / w : 2 - w; return main * (this.garb < 3 ? w : 1 + 1e-4 * w)","w = w > 1 ? 1 / w : 2 - w; if (this.garb === 4) return main / (1 + Math.min(1e-3, 1e-6 * (r.xp + r.aps))) * (1 - 1e-3 * r.pay / (1 + r.pay) + 1e-6 * w); return main * (this.garb < 3 ? w : 1 + 1e-4 * w)")
# the step that lacks a material
r("        if (this.fresh_ && g[k] && amt * Math.min(BIG, this.unit(what)) > 600 && !(g[k].k === 'do' && g[k].u[0] === 'xp'","        if (this.close && this.pulled_ && g[k] && amt * Math.min(BIG, this.unit(what)) > 300) { const y = this.unhurried(pl, k, st, what, amt); if (y) { g[k] = y; return k } }\n        if (this.fresh_ && g[k] && amt * Math.min(BIG, this.unit(what)) > 600 && !(g[k].k === 'do' && g[k].u[0] === 'xp'")
r("  /* Block x of a plan that is made over lacks amt of item i (t seconds to get it), and most of what it uses up is there.","""  /* Block k of a plan that is made over lacks amt of item i and wears something that only makes it quicker, though what it is there for comes by the time (experience from tablets): it is dressed so that the material lasts longer (w: 4),
     if nothing that later blocks count on gets lost by that which is worth more. Returns the block or null */
  unhurried(pl, k, st, i, amt) {
    const x = pl.genes[k], u = x.u; if (x.k !== 'do' || x.a === 'AGI' || x.w === 4 || !u || !(u[0] === 'xp' || u[0] === 'sec' && u[3] === 'xp')) return null; const a = this.tier(st, x.a), c = x.c || 0; if (!a || a.kind === 'combat' || a.kind === 'course' || !a.gear || !a.gear.length) return null
    const old = this.garb, rate = w => { this.garb = w; try { return this.rec(st, a, c, this.gearFor(st, a, c, u)) } finally { this.garb = old } }, r0 = rate(x.w || 0), r = rate(4), v0 = r0 ? this.worth(a, r0, u) : 0, v = r ? this.worth(a, r, u) : 0; if (!(v0 > 0) || !(v > 0.995 * v0)) return null
    const eats = r => { let q = 0; for (const n of r.neg) if (r.it[n] === i) q -= r.iq[n]; return q }, less = eats(r0) - eats(r); if (!(less > 0.01 * eats(r0))) return null; const l = u[0] === 'xp' ? (u[2] - st.xp[u[1]]) / v0 : u[2]; if (!(l > 0)) return null
    const side = this.forgone(a, r0, r, l, v0 / v).filter(y => !(y[0] < 0 && -1 - y[0] === (u[0] === 'xp' ? u[1] : u[4]))), lost = (side.length ? this.sideloss(pl, { k, side }, st) : 0) + l * (v0 / v - 1); if (!(lost < 0.8 * this.fairly(pl, st, i, Math.min(amt, less * l)))) return null
    this.stat.unhurried = (this.stat.unhurried || 0) + 1; return { ...x, w: 4 }
  }
  /* What y of the result u takes in way z (from src) at the state st: by the rates of that moment where they can be reckoned, otherwise by its list price */
  really_(st, z, u, y) { const a = z[0]; return a.boost && a.kind !== 'course' && a.kind !== 'combat' ? this.waycost(st, a, z[3] || 0, y, u[0] === 'xp' ? r => this.xpr(a, r, u[1]) : u[0] === 'have' ? r => this.item(r, u[1]) : u[0] === 'gp' ? r => this.value(r) : r => r.mxp, u) : z[1] * (u[0] === 'have' ? this.finds(a, u[1], y) : y) }
  /* Block x of a plan that is made over lacks amt of item i (t seconds to get it), and most of what it uses up is there.""")
r("    let b = null, c = Infinity; for (const z of l) { if (z[0].key === x.a || z[0].kind === 'combat' || !z[2].every(y => this.has(st, y)) || this.takes(st, z, i)) continue; const s = z[1] * (u[0] === 'have' ? this.finds(z[0], u[1], w * gone) : 1); if (s < c && this.unplowed(st, i, pl.snap[pl.genes.indexOf(x)][0], z, u, w * gone)) { c = s; b = z } }\n    if (!b || !(gone * Math.max(0.1 * own, w * c - own) < 0.8 * t) || !(gone * Math.max(0.1 * own, w * c - own) + this.besides(pl, st, x, b, u, w * gone) < 0.8 * t)) return null;",
"""    const r1 = this.rec(st, a, x.c || 0, this.gearFor(st, a, x.c || 0, u)), v1 = r1 && typeof r1 !== 'string' ? u[0] === 'xp' ? this.xpr(a, r1, u[1]) : this.item(r1, u[1]) : 0, mine = v1 > 0 ? w / v1 : own, L = []; for (const z of l) { if (z[0].key === x.a || z[0].kind === 'combat' || !z[2].every(y => this.has(st, y)) || this.takes(st, z, i)) continue; L.push([z[1] * (u[0] === 'have' ? this.finds(z[0], u[1], w * gone) : 1), z]) }
    let b = null, c = Infinity; for (const [, z] of L.sort((p, q) => p[0] - q[0]).slice(0, 8)) { const s = this.really_(st, z, u, w * gone); if (s < c && this.unplowed(st, i, pl.snap[pl.genes.indexOf(x)][0], z, u, w * gone)) { c = s; b = z } }
    const more = Math.max(0.1 * gone * own, c - gone * mine); if (!b || !(more < 0.8 * t) || !(more + this.besides(pl, st, x, b, u, w * gone) < 0.8 * t)) return null;""")
r("!(old && old.has(z[0].key + '|' + (z[3] || 0)))).map(z => [z[1] * (u[0] === 'have' ? this.finds(z[0], u[1], w) : w), z]).filter(z => z[0] < 0.3 * t && ","!(old && old.has(z[0].key + '|' + (z[3] || 0)))).map(z => [z[1] * (u[0] === 'have' ? this.finds(z[0], u[1], w) : w), z]).sort((p, q) => p[0] - q[0]).slice(0, 12).map(z => [this.really_(st, z[1], u, w), z[1]]).filter(z => z[0] < 0.3 * t && ")
open(p,'w').write(s)
p=J+'/convert.js'; s=open(p).read()
r("...(g[4] & 24 ? { w: g[4] >> 3 & 3 } : {})","...(g[4] & 56 ? { w: g[4] >> 3 & 7 } : {})")
open(p,'w').write(s)
p=J+'/search.js'; s=open(p).read()
r("for (const w of [x.w || 0, 0, 1, 2, 3]) {","for (const w of [x.w || 0, 0, 1, 2, 3, 4]) {")
r("const l = [0, 1, 2, 3].filter(w => w !== now &&","const l = [0, 1, 2, 3, 4].filter(w => w !== now &&")
r("or for mastery (2; planner.js fit).","or for mastery (2), or for what makes the material last (4; planner.js fit).")
open(p,'w').write(s)
