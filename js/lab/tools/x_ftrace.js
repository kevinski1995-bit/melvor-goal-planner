'use strict'
/* AT=k FAM=a,b [APART=1]: puts these familiars into the fight of step k and prints every shortage and what the repair makes of it */
module.exports = ({ P, p, T, I, out, nm, H }) => {
  P.offer(); const k = +process.env.AT, x = p.genes[k], v = P.vars[x.c || 0], c = P.vary(v, { fam: (process.env.FAM || '').split(',').filter(z => z !== '').map(Number), ...(process.env.APART ? { apart: 1 } : {}) })
  const say = v => 'fam ' + v.fam.map(f => T.cfam[f].id).join('+') + (v.apart ? ' apart' : '') + ' con ' + (v.con >= 0 ? T.items[T.ccons[v.con].i] : v.con) + ' pot ' + v.pot + ' pr ' + JSON.stringify(v.pr) + ' wear ' + v.wear.map(i => T.items[i].split(':')[1]).join(',') + ' lam ' + v.lam + ' acc ' + v.acc + ' task ' + v.task
  out('was', say(v)); out('new', c, say(P.vars[c]), JSON.stringify(P.vars[c].reqs).slice(0, 200)); const q = P.clone(p), g = { ...x, c, e: undefined }; q.genes.splice(k, 1, g); let n = 0
  const m = P.mend; P.mend = function (pl, z) { const l = pl.genes.length, at = pl.genes.indexOf(g), r = m.call(this, pl, z); if (n++ < 40) out('  short', z.k, z.kind, z.what === undefined ? '' : JSON.stringify(z.what).slice(0, 60), typeof z.what === 'number' && T.items[z.what] ? '' : '', z.amt === undefined ? '' : (+z.amt).toFixed(1), 'at', nm(pl.genes[Math.min(z.k, pl.genes.length - 1)]).slice(0, 60), '->', r === undefined ? '' : JSON.stringify(r).slice(0, 40), 'genes', l, '->', pl.genes.length, 'gene', at, pl.genes.indexOf(g)); return r }
  P.bold = true; let ok; try { ok = P.repair(q, p.T * +(process.env.FAR || 1.3), k, 300) } finally { P.bold = false; P.mend = m } out(ok ? 'real ' + ((p.T - q.T) / 60).toFixed(0) + ' min' : 'FAILED', 'fixes', n)
}
