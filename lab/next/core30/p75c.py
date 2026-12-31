#!/usr/bin/env python3
"""p75c.py <core folder>: (after p75b) bide (Denkfehler 13): a plan began with four hours of Raw Shark for GP without tablets, eight hours later it caught the same fish with Mole and Octopus. The larger part of such a step goes behind the first tablets
for its skill and is done with them (51.4 -> 50.9 h after the same search). Right after the change the plan is 4 % longer, so what is of no use any more goes first and the money is taken from where it comes by the way now"""
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read(); h=sys.argv[1]+'/core.js'; c=open(h).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("""  /* Summoning is best trained by the way: every tablet that is used up in a long step gives experience as well.""","""  /* A long step without tablets (four hours of Raw Shark for GP right at the start) in front of others of the same skill that have some: the larger part of it goes behind the place where tablets for this skill are used for the first time, and uses them, so
     its time trains Summoning as well. Only what is needed until then stays where it is. The plan is longer at first, by what is still made for the old order (see amends) */
  bide(p, secs = 3) {
    const SM = this.SUM, G = this.gXp, end = Date.now() + 1000 * secs, no = this.bided_ ||= new WeakMap(); if (SM < 0 || !(G[SM] > 0) || !(p.snap.length > p.genes.length)) return p; const S = p.snap, g = p.genes, dur = k => S[k + 1][0] - S[k][0], fam = (x, k) => { const z = x.k === 'do' && x.a !== 'AGI' && this.act(x.a), c = z && z.kind !== 'combat' && z.combos && z.combos[x.c || 0]; return c && c.tabs && c.tabs.length && this.bare(p, k) < 0 ? c : null }
    const least = Math.max(900, 0.008 * p.T), later = new Map(), L = []; for (let k = g.length - 1; k >= 0; k--) {
      const x = g[k]; if (x.k !== 'do' || x.a === 'AGI' || !(dur(k) > 1)) continue; const a = this.act(x.a); if (a.kind === 'combat' || a.skill === SM) continue; const c = fam(x, k); if (c) { const m = later.get(a.skill) || new Map(); later.set(a.skill, m); m.delete(c.name); m.set(c.name, k); continue }
      const u = x.u, own = u[0] === 'xp'; if (!(dur(k) > least) || !(this.earns(u) || u[0] === 'sec' || own) || !later.has(a.skill)) continue; for (const [name, j] of [...later.get(a.skill)].reverse().slice(0, 2)) { const c = a.combos ? a.combos.findIndex(z => z.name === name) : -1; if (c > 0) for (const f of [0.25, 0.1, 0.5]) L.push([dur(k) * (1 - f), x, g[j], c, f]) }
    }
    if (!L.length) return p; L.sort((a, b) => b[0] - a[0]); for (const [d, x, y, c, f] of L) {
      if (Date.now() > end - 600) break; const M = no.get(x) || new Map(), id = c + '|' + f; no.set(x, M); if (Math.abs(M.get(id) / p.T - 1) < 0.01) continue; M.set(id, p.T); const k = g.indexOf(x), j = g.indexOf(y), u = x.u, q = this.clone(p), A = S[k][1], B = S[k + 1][1]
      const part = u[0] === 'gp' ? ['gp', u[1], this.funds(A) + f * (this.funds(B) - this.funds(A))] : u[0] === 'xp' ? ['xp', u[1], A.xp[u[1]] + f * (B.xp[u[1]] - A.xp[u[1]])] : u[0] === 'sec' ? [u[0], u[1], f * u[2], ...u.slice(3)] : null; if (!part) continue; const rest = { ...x, c, e: undefined, h: undefined, u: u[0] === 'xp' ? u : ['sec', this.earns(u) ? 1 : 0, d, ...u[0] === 'sec' ? u.slice(3) : []] }
      q.genes = [...g.slice(0, k), { ...x, u: part }, ...g.slice(k + 1, j), rest, ...g.slice(j)]; const bold = this.bold, due = this.due; this.bold = true; this.due = Math.min(due || Infinity, Date.now() + Math.max(1500, 0.6 * (end - Date.now()))); let ok = false; try { ok = this.repair(q, 1.12 * p.T, k, 300) } finally { this.bold = bold; this.due = due } if (!ok) continue
      const top = this.score(p) - 1e-6; let z = this.excess(q, 0.6); if (this.score(z) >= top && this.score(z) < 1.07 * top) z = this.vend(z, 0.5); if (this.score(z) >= top && this.score(z) < 1.06 * top) z = this.forgo(z, 0.8, () => {}).p; if (this.score(z) < top) return z
    } return p
  }
  /* Summoning is best trained by the way: every tablet that is used up in a long step gives experience as well.""")
r("      if (S.grip !== best && S.count.forgo","      if (S.bider !== best && S.count.forgo && S.rest === false && S.dry > 1 && left > 1.6 && this.gXp[this.SUM] > 0 && thrives('bide', 0.04, 0.2)) {      // what is done without tablets waits until there are some\n        const p = this.bide(best, Math.min(3, left)), s = this.score(p); if (s < was - 1e-6) { best = p; S.vain.clear(); S.dry = 0 } else S.bider = best; if (Date.now() - t > 5 || s < was - 1e-6) { note('bide', was, this.score(best), t); if (log && s < was - 1) console.log('   bide', (was / 3600).toFixed(2), '->', (s / 3600).toFixed(2)); continue }\n      }\n      if (S.grip !== best && S.count.forgo")
assert c.count("this.avowed_ = ")+c.count("this.quest_ = ")>=1; c=c.replace("this.quest_ = ","this.quest_ = this.bided_ = ",1)
open(f,'w').write(s); open(h,'w').write(c); print('p75c',f)
