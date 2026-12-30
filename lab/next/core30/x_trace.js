'use strict'
/* gp, funds and the items I= (numbers) at the snapshots F=..E= */
module.exports = ({ P, p, T, out, H }) => {
  const nm = x => x.k === 'do' ? x.a.split(':').slice(-1)[0] + (x.c ? '#' + x.c : '') + '>' + JSON.stringify(x.u).slice(0, 60) + Object.keys(x).filter(k => !'kacu'.includes(k)).map(k => ' ' + k + '=' + JSON.stringify(x[k])).join('') : x.k + (x.n || (x.g !== undefined ? T.boosts[x.g].key : x.i !== undefined ? ' ' + T.items[x.i].split(':').pop() : '')); const I = (process.env.I || '').split(',').filter(Boolean).map(Number)
  for (let k = +process.env.F; k <= +process.env.E && k < p.snap.length; k++) { const [t, s] = p.snap[k]; out(String(k).padStart(3), (t / 60).toFixed(1).padStart(8), 'min gp', s.gp.toFixed(0), 'funds', P.funds(s).toFixed(0), I.map(i => T.items[i].split(':').pop() + ' ' + s.items[i].toFixed(1) + '/' + s.free[i].toFixed(1)).join(', '), '| next', p.genes[k] ? nm(p.genes[k]) : 'end', p.logs[k + 1] ? JSON.stringify(p.logs[k + 1]).slice(0, 200) : '') }
}
