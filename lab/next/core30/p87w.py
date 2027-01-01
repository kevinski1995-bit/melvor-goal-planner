#!/usr/bin/env python3
"""p87w (Denkfehler 93): when one kind of ammunition was used up before the end of a fight, all that the rest takes was asked for again of a single kind, although other kinds were there for most of it (9'494 Bronze Arrows for the last 40 minutes of a dungeon, with 6'369 Sapphire Bolts in the bank). All kinds together count now, and only what is missing is asked for."""
import sys
J = sys.argv[1]
def sub(f, l):
    p = J + '/' + f; s = open(p).read()
    for a, b in l: assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    open(p, 'w').write(s)
sub('planner.js', [
 ("if (!this.stead(st, a, shot, u, sec, ci)) { const [s2, n] = this.shots(st, a, shot, u, sec, ci), h = s2 === shot ? 0 : st.items[s2]; throw n > h ? new Short(k, 'item', s2, n - h) : new Short(k, 'item', shot, this.needs(st, a, shot, u, sec, 10, null, ci)) } }",
  "const f = this.stead(st, a, shot, u, sec, ci); if (!(f >= 0.97)) { const [s2, n] = this.shots(st, a, shot, u, sec, ci, 1 - f); throw new Short(k, 'item', s2, n) } }"),
 ("  shots(st, a, i0, u, sec, c) {\n    const T = this.T, e0 = T.eq.find(e => e.i === i0), n0 = this.needs(st, a, i0, u, sec, 10, null, c);",
  "  shots(st, a, i0, u, sec, c, f = 1) {      // (f: the share of the rest that the ammunition in the bank does not do for)\n    const T = this.T, e0 = T.eq.find(e => e.i === i0), n0 = Math.max(10, f * this.needs(st, a, i0, u, sec, 10, null, c));"),
 ("const m = Math.max(10, q * x * 1.02), t = x + (st.items[e.i] >= m ? 0 : this.now(st, e.i, m - st.items[e.i])); if (t < 1e16) l.push([t, e.i, m]) })",
  "const m = Math.max(10, f * q * x * 1.02), t = f * x + this.now(st, e.i, m); if (t < 1e16) l.push([t, e.i, m]) })"),
 ("  /* whether ammunition of another kind (for any weapon) that is there does for the rest of the fight, not much slower than the one that is used up. No estimates in here: a plan always plays the same */",
  "  /* how much of the rest of a fight the ammunition that is there does for (1: all of it): one other kind (for any weapon), not much slower than the one that is used up, or several of them one after the other. No estimates in here: a plan always plays the same */"),
 ("most = t0 ? 2 * t0[0] + 1800 : Infinity; return T.eq.some((e, n) => { if (!(st.items[e.i] >= 10) || !fits(e)) return false; const t = time(e, n); return t && st.items[e.i] >= t[1] && t[0] <= most })",
  "most = t0 ? 2 * t0[0] + 1800 : Infinity; let f = 0; for (const [n, e] of T.eq.entries()) { if (!(st.items[e.i] >= 10) || !fits(e)) continue; const t = time(e, n); if (!t || !(t[0] <= most)) continue; if (st.items[e.i] >= t[1]) return 1; f += st.items[e.i] / t[1] } return Math.min(1, f)"),
])
print('p87w ok')
