# p26q.py <js dir with p26p>: the pool for the dear last levels of a mastery (search.js: doles, dole)
import sys
D=sys.argv[1]
s=open(D+'/search.js').read()
a="  /* tries them for up to secs seconds, the most promising first */\n  vend("; assert s.count(a)==1
b="""  /* Without more room in the pool a level above some 80 to 94 costs more than what fits above its step, so only the running action gets help there, just before each of its levels. A mastery that is dear to train goes level by level then, and in between a quick action of the skill fills
     the pool: it pays all that fits each time. Changes of plan p as in vends */
  doles(p) {
    const g = p.genes, N = g.length, S = p.snap, L = [], sure = p.T * 2e-5 + 60; if (!this.mg.length) return L; this.goods(p)
    for (let k = 0; k < N; k++) {
      const x = g[k]; if (x.k !== 'do' || x.u[0] !== 'mxp' || x.a === 'AGI' || x.h) continue; const st = S[k][1], b = S[k + 1][1], a = this.tier(st, x.a), s = a.skill, m = x.u[1], y = st.mxp[m], l0 = this.level(y), l1 = this.level(b.mxp[m] + 1e-3); if (a.m !== m || a.kind === 'combat' || l1 < l0 + 2 || !this.cap[s]) continue
      const r = this.rec(st, a, x.c || 0, this.gearFor(st, a, x.c || 0, x.u)), full = this.cap[s] * Math.max(r && r.pcap || 1, this.brim[s]), top = full - 0.95 * this.cap[s]; if (!r || !(r.mxp > 0) || this.X(l1) - this.X(l1 - 1) <= top) continue
      const d = S[k + 1][0] - S[k][0]; let mat = 0; for (const j of p.uses[k] || []) { const q = st.items[j] - b.items[j]; if (q > 1e-9) { const c = this.costof(p, j); if (c < Infinity) mat += q * c } }
      const fill = this.fill_ && this.fill_[s] && this.fill_[s].find(z => !this.trains(z[1], m) && z[2].every(q => this.has(st, q))); if (!fill) continue; const was = this.helped(st, a, r, b.mxp[m]); if (!(was > 0)) continue
      let T = 0, F = 0, P = this.above(st, s), z = y; const steps = []; for (let l = l0; l < l1; l++) { const e = Math.min(b.mxp[m], this.X(l + 1) + 1e-6) - z, o = Math.max(0, e - top), t = o / r.mxp, need = Math.max(0, Math.min(top, e) - P - t * r.pool); steps.push([need > 0.02 * top || l === l0, Math.min(b.mxp[m], this.X(l + 1) + 1e-6)]); F += need; T += t; P = Math.max(0, P + need + t * r.pool - Math.min(top, e)); z += e }
      const f = Math.min(1, T / was), gain = (d + mat) * (1 - f) - F * fill[0]; if (process.env.VEND) console.log('   dole?', k, x.a, (d / 3600).toFixed(1) + ' h', 'material', (mat / 3600).toFixed(1), 'share', f.toFixed(2), 'fill', (F * fill[0] / 3600).toFixed(1), 'gain', (gain / 3600).toFixed(1)); if (!(gain > sure)) continue
      L.push([gain, 'd' + k + x.a + y.toFixed(0), h => {
        const o = []; for (const [w, e] of steps) { if (w) o.push(this.do([fill[1], 0, 0, 0], ['fill', s, full * (1 - 1e-6)])); o.push({ ...x, u: ['mxp', m, e] }) } let low = k
        for (const [j] of a.inp || []) { let less = Math.max(0, st.items[j] - b.items[j]) * (1 - f) * 0.97; for (let n = k - 1; n >= 0 && less > 1e-6; n--) if (h[n].k === 'do' && h[n].u[0] === 'have' && h[n].u[1] === j) { const w = S[n][1].items[j], v = Math.max(w, h[n].u[2] - less); less -= h[n].u[2] - v; h[n] = { ...h[n], u: ['have', j, Math.max(1e-3, v)] }; low = n } }
        h.splice(k, 1, ...o); return low
      }])
    } return L.sort((a, b) => b[0] - a[0])
  }
"""
s=s.replace(a,b+a)
a="const end = Date.now() + 1000 * secs; let L = this.vends(p)\n    while"; assert s.count(a)==1
s=s.replace(a,"const end = Date.now() + 1000 * secs, all = p => this.vends(p).concat(this.doles(p)).sort((a, b) => b[0] - a[0]); let L = all(p)\n    while")
a="p = b; stat.ok++; L = this.vends(p) }"; assert s.count(a)==1
s=s.replace(a,"p = b; stat.ok++; L = all(p) }")
open(D+'/search.js','w').write(s)
s=open(D+'/search.js').read()
a="const fill = this.fill_ && this.fill_[s] && this.fill_[s].find(z => !this.trains(z[1], m) && z[2].every(q => this.has(st, q))); if (!fill) continue;"; assert s.count(a)==1
s=s.replace(a,"let fill = null, tried = 0; for (const z of this.fill_ && this.fill_[s] || []) { if (tried > 8) break; if (this.trains(z[1], m) || z[1].kind === 'combat' || !z[2].every(q => this.has(st, q))) continue; tried++; const r = this.rec(st, z[1], 0, this.gearFor(st, z[1], 0, ['fill', s, full])); if (!r || !(r.pool > 0)) continue; let c = 1; for (const n of r.neg) c += Math.min(1e6, -r.iq[n] * this.costof(p, r.it[n])); if (!fill || c / r.pool < fill[0]) fill = [c / r.pool, z[1]] } if (!fill) continue;")
open(D+'/search.js','w').write(s)
