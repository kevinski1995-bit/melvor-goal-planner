'use strict'
/* AT=k: puts the TOP best familiars by the estimate into the fight of step k, repairs the whole plan (up to FAR times its length), prints what it costs and the steps that came in */
module.exports = ({ P, p, T, I, out, nm, H }) => {
  P.offer(); if (process.env.LEASH) P.leash = +process.env.LEASH - 1; const far = +(process.env.FAR || 1.3), top = +(process.env.TOP || 5)
  for (const k of (process.env.AT || '').split(',').map(Number)) {
    const x = p.genes[k], D = p.snap[k + 1][0] - p.snap[k][0]; P.look(p); P.glance(p, k); const l = P.extras_(p, k, 'fam').sort((a, b) => a[0] - b[0]), v = P.vars[x.c || 0], now = l.find(([t, z]) => (z.fam || []).join() === v.fam.join()), t0 = now ? now[0] : D
    out('STEP', k, nm(x).slice(0, 60), (D / 60).toFixed(0) + ' min', 'fam', v.fam.map(f => T.cfam[f].id).join('+') || '-', 'marks', T.cfam.map(f => f.mark + ':' + Math.floor(p.snap[k][1].marks[f.mark] || 0)).join(' ').slice(0, 120))
    for (const [t, z] of l.slice(0, top)) {
      const c = P.vary(v, z), fam = (z.fam || []).map(f => T.cfam[f].id).join('+') || 'none'; if (c === (x.c || 0)) continue
      for (const [w, g] of [['own', P.ownwares(p, k, c)], ['plain', [{ ...x, c, e: undefined }]]]) {
        if (!g) { out('   ', fam, w, 'no'); continue } const q = P.clone(p), had = new Set(p.genes); q.genes.splice(k, 1, ...g); P.bold = true; let ok; const c0 = Date.now(); try { ok = P.repair(q, p.T * far, k, 300) } finally { P.bold = false }
        out('   ', fam + (z.apart ? ' apart' : ''), w, 'hope', ((t0 - t) / 60).toFixed(0) + ' min', ok ? 'real ' + ((p.T - q.T) / 60).toFixed(0) + ' min, score ' + ((P.score(p) - P.score(q)) / 60).toFixed(0) : 'FAILED ' + JSON.stringify(P.why || q.why || '').slice(0, 100), ((Date.now() - c0) / 1000).toFixed(1) + ' s')
        if (ok && +process.env.SHOW) { const n = q.genes.map((y, i) => [y, i]).filter(([y]) => !had.has(y)); for (const [y, i] of n.slice(0, +process.env.SHOW)) out('         +', i, nm(y).slice(0, 70), ((q.snap[i + 1][0] - q.snap[i][0]) / 60).toFixed(1) + ' min'); const left = new Set(q.genes), gone = p.genes.map((y, i) => [y, i]).filter(([y]) => !left.has(y)); for (const [y, i] of gone.slice(0, +process.env.SHOW)) out('         -', i, nm(y).slice(0, 70), ((p.snap[i + 1][0] - p.snap[i][0]) / 60).toFixed(1) + ' min') }
      }
    }
  }
}
