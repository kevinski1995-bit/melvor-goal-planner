'use strict'
/* HOOK for logic_h.js: what harness and cleft do in the real worker */
module.exports = I => { const G = I.GS(), Pr = G.prototype, H = 3600, t0 = performance.now(), at = () => ((performance.now() - t0) / 1000).toFixed(1), h = q => q ? (q.T / H).toFixed(2) + '/' + q.genes.length : '-'
  const hs = Pr.harness, cl = Pr.cleft, rp = Pr.repair; let deep = 0, n = 0, L = null
  Pr.harness = function (p, end, tries, direct) { const B = this.hind_, was = [B ? h(B.q) + (B.over ? ' over' : '') + (B.cut ? ' cut' : '') : 'none', 'cut_ ' + ((this.cut_ || 0) / H).toFixed(2), 'long ' + this.lengthy(p)]; deep++; n = 0; L = new Map(); const t = Date.now(); let r; try { r = hs.call(this, p, end, tries, direct) } finally { deep-- } const C = this.hind_; console.log('  HARN', at(), h(p), '->', h(r), ((Date.now() - t) / 1000).toFixed(1) + ' of ' + ((end - t) / 1000).toFixed(1) + ' s', direct ? 'direct' : '', '| line before', was.join(' '), '| after', C ? h(C.q) + (C.over ? ' over' : '') + (C.cut ? ' cut' : '') : 'none', '| repairs', n, 'drilled', this.drilled(r).toFixed(3)); return r }
  Pr.cleft = function (p, ...a) { if (process.env.DUMPC) require('fs').writeFileSync(process.env.DUMPC + '_' + (globalThis.nc = (globalThis.nc || 0) + 1), JSON.stringify({ T: p.T, genes: p.genes.map(x => I.C().to(x)) })); const t = Date.now(), y = cl.call(this, p, ...a); console.log('    CLEFT', at(), h(p), '->', h(y), ((Date.now() - t) / 1000).toFixed(1) + ' s'); return y }
  Pr.repair = function (...a) { if (deep) n++; return rp.apply(this, a) }
}
