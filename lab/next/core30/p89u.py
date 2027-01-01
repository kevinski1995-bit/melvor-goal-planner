# python3 p89u.py <js folder>: 141: a fight trains several skills at once. What it gives to other goals counts in `zeal` and `rival`, and a fight for Prayer, Hitpoints or Slayer may be fought in a style that a goal still needs
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
r("""  /* The long fights with other prayers, potions or tablets, most promising first:""","""  /* What step k of plan p trains beside what it is for (skill sk) counts too where the goals ask for it: with prayers a fight for Ranged 99 brings half of Prayer 99. A function of a fight, its rates and how long it takes: the seconds it saves later on, less those
     for what it no longer trains. null where only one of the skills of fights is a goal */
  sidegain(p, k, sk) {
    const L = (this.manifold ||= this.cs.filter(s => this.gXp[s] > 0)).filter(s => s !== sk && this.gXp[s] > p.snap[k][1].xp[s] + 1); if (!L.length) return null; this.goods(p); const A = p.snap[k][1].xp, B = p.snap[k + 1][1].xp
    return (a, r, u) => { let v = 0; for (const s of L) { const d = Math.min(this.gXp[s] - A[s], this.xpr(a, r, s) * u) - Math.min(this.gXp[s], B[s]) + A[s]; if (d > 1) v += this.eased(p, k, s, d); else if (d < -1) v -= this.eased(p, k, s, -d, true) } return v }
  }
  /* The long fights with other prayers, potions or tablets, most promising first:""")
# zeal
r("q0 = r0 ? of(r0) : 0; if (!(q0 > 0)) return\n          if (s === this.PRAY) this.hymns(st, a, x.c || 0);","q0 = r0 ? of(r0) : 0; if (!(q0 > 0)) return\n          const side = this.sidegain(p, k, s); if (s === this.PRAY || side && this.gXp[this.PRAY] > st.xp[this.PRAY] + 1) this.hymns(st, a, x.c || 0);")
r("if (!(q > q0)) continue; const u = t * q0 / q, g = t - u - 0.05 * Math.max(0, (r.pp || 0) * u - (r0.pp || 0) * t); if (g > 30) l.push({ k, c, g, n: e + x.a","if (!(q > q0) && !(side && q > 0.5 * q0)) continue; const u = t * q0 / q, g = t - u + (side ? side(a, r, u) : 0) - 0.05 * Math.max(0, (r.pp || 0) * u - (r0.pp || 0) * t); if (g > 30) l.push({ k, c, g, n: e + x.a")
# rival: the same with another monster
r("          const style = x.a.slice(x.a.lastIndexOf(':') + 1), chant = sk === this.PRAY ? c : 0, nk =","          const side = this.sidegain(p, k, sk), style = x.a.slice(x.a.lastIndexOf(':') + 1), chant = sk === this.PRAY ? c : 0, nk =")
r("if (m1 < 0.8 * m0) break; if (y === x.a) continue;","if (m1 < (side ? 0.5 : 0.8) * m0) break; if (y === x.a) continue;")
r("if (++seen > (chant ? 24 : 12)) break;","if (++seen > (chant || side ? 24 : 12)) break;")
r("if (!(q > 1.02 * q0)) continue; const u = t * q0 / q, m = Math.max(0, r.need * u - eats - r0.need * t); const w = Math.max(0, c0 * t - this.item(r, C) * u - coin[k + 1]), g = t - u - 0.08 * w","if (!(q > 1.02 * q0) && !(side && q > 0.5 * q0)) continue; const u = t * q0 / q, m = Math.max(0, r.need * u - eats - r0.need * t); const w = Math.max(0, c0 * t - this.item(r, C) * u - coin[k + 1]), g = t - u + (side ? side(b, r, u) : 0) - 0.08 * w")
open(p,'w').write(s); print('ok')
