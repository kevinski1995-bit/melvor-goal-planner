#!/usr/bin/env python3
"""p57e.py <js dir>: omni: one action for several things that are missing (Bob the Farmer has every seed), also one that is not open yet, with its real rates"""
import sys
D=sys.argv[1]
def patch(f, reps):
    p=f'{D}/{f}'; s=open(p).read()
    for a,b in reps:
        assert s.count(a)==1,(f,s.count(a),a[:80]); s=s.replace(a,b)
    open(p,'w').write(s)
patch('search.js',[("  /* Several things at once: from the moment on when only one of them is missing,","""  /* One action for several things that are missing, miss: [[item, how many], ..]: the few whose way there, with what it needs to be open and the best other way for each thing it does not bring, takes the least time. A repair takes the
     quickest source for each thing, one after the other, and a list of prices knows a target of thieving only as a new character meets it: so its real rates count here, with the levels it asks for. Returns [{ s: source, i, n: the slowest thing, l: things, t, u, sum }, ..] */
  omni(st, miss, most = 3) {
    const T = this.T, by = new Map(), low = new Map(), near = new Map(), at = s => {      // the state in which that source is open: the levels it asks for are there
      const need = s[2] ? s[2].filter(r => !this.has(st, r)) : []; if (!need.length) return st; if (need.some(r => r[0] !== 0)) return null; const id = need.join(); let x = near.get(id); if (x === undefined) { x = this.copy(st); for (const [, k, q] of need) if (x.xp[k] < q) x.xp[k] = q; near.set(id, x) } return x }
    const ran = (s, l) => {      // followed on its way: mastery and levels grow, 40 times as many seeds an hour in the end. Food counts with what it costs, what else is missing does not. The thing that took longest is the one to wait for
      const x = at(s), key = s[0].key, c = s[3] || 0; if (!x || key === 'AGI' || this.act(key).kind === 'combat') return null; const z = this.copy(x), got = l.map(() => 0); let t = 0, last = l[0], dt = 120
      try { for (let n = 0; n < 60; n++, dt *= 1.25) {
        const a = this.tier(z, key), r = this.rec(z, a, c, this.gearFor(z, a, c, ['have', l[0][0], 1e9])); if (!r || typeof r === 'string') return null; const f = 1 / (1 + (r.need || 0) * this.cf); let far = 0, at = -1; const v = l.map(([i, q], k) => { const w = this.item(r, i) * f, d = q - got[k]; if (d > 1e-6) { const h = w > 0 ? d / w : 1e12; if (h > far) { far = h; at = k } } return w })
        if (at < 0) break; last = l[at]; const d = Math.min(far, dt); t += d; for (let k = 0; k < l.length; k++) got[k] += v[k] * d; if (far <= dt) break; const g = d * f; z.xp[a.skill] += this.xpr(a, r, a.skill) * g; if (a.m >= 0) z.mxp[a.m] += (r.mxp || 0) * g; if (n === 59) return null
      } } catch (e) { if (!(e instanceof Short)) throw e; return null } return { t, i: last[0], n: last[1] } }
    for (const [i, n] of miss) {
      const L = []; for (const s of this.src(st, 'item', i) || []) { const lock = s[2] && s[2].some(r => !this.has(st, r)) ? this.ulock(st, s[2]) : 0; if (!(lock < 1e7) || !(n * s[1] < 1e9)) continue; const k = s[0].key + '|' + (s[3] || 0), e = by.get(k) || { s, l: [], w: [], t: 0, u: lock }; by.set(k, e); e.l.push(i); e.w.push([i, n, n * s[1]]); L.push([lock + n * s[1], s, lock]) }
      let b = 1e12; for (const [t, s, u] of L.sort((a, b) => a[0] - b[0]).slice(0, 4)) { const r = s[0].kind === 'thieving' ? ran(s, [[i, n]]) : null; b = Math.min(b, r ? u + r.t : t) } low.set(i, b)
    }
    const rest = e => miss.reduce((a, z) => a + (e.l.includes(z[0]) ? 0 : low.get(z[0])), 0), all = [...by.values()].filter(e => e.l.length > 1); for (const e of all) { e.w.sort((a, b) => b[2] - a[2]); e.t = e.w[0][2]; e.i = e.w[0][0]; e.n = e.w[0][1]; e.sum = e.u + e.t + rest(e) }
    const top = all.sort((a, b) => b.l.length - a.l.length || a.sum - b.sum).slice(0, 12); for (const e of top) { const r = ran(e.s, e.w); if (r) { e.t = r.t; e.i = r.i; e.n = r.n; e.sum = e.u + e.t + rest(e) } }
    const seen = new Set(), out = []; for (const e of top.sort((a, b) => a.sum - b.sum || b.l.length - a.l.length)) { const k = e.s[0].key; if (seen.has(k)) continue; seen.add(k); out.push(e); if (out.length >= most) break } return out
  }
  /* Several things at once: from the moment on when only one of them is missing,""")])
