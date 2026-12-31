/* where the rest of a running plan gets longer: PLAYB = the case, LOGF/N = log with the DUMP lines and which of them (planned seconds of every step): the plan is mended as the worker does it at first (loan), then planned hours against new hours, step by step (steps matched by their text, in order); MIN= hours */
const zlib = require('zlib'), fs = require('fs')
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const L = fs.readFileSync(process.env.LOGF, 'latin1').split('\n').filter(l => l.startsWith('DUMP H')), D = JSON.parse(zlib.gunzipSync(Buffer.from(L[+(process.env.N || 0)].slice(5), 'base64'))), MIN = +(process.env.MIN || 0.5)
  const G = goalOf(d.goals), J = x => x ? (x.a || x.g !== undefined && (T.boosts[x.g] || {}).key || x.k) + (x.c ? '#' + String(x.c).slice(0, 30) : '') + ' ' + JSON.stringify(x.u ? x.u.map((y, i) => i === 1 && x.u[0] === 'have' ? T.items[y] : i === 1 && x.u[0] === 'xp' ? T.skills[y].slice(8) : y) : x.n || x.i || '') : '-'
  WT.farm = d.state.farm || null; WT.found = d.state.found || null; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.occ = d.state.occ || 0; P.loot = d.plan.loot === null ? Infinity : d.plan.loot || 1800; P.t0 = d.plan.begun || 0; P.estimate()
  const raw = d.plan.genes.map(x => WC.from(x)), text = raw.map(J); P.sure = new WeakSet(raw.filter(x => x.k === 'slots')); const p = P.plan(P.stale(raw, P.start_, false)); P.fresh_ = true; P.temp = 16; P.until = Date.now() + 40000
  const q = P.loan(p.genes); const ok = q && P.repair(q, Infinity, 0, 2500); out('mended', ok, ok ? (q.T / H).toFixed(2) + ' h' : '', 'planned', (D.dts.reduce((a, b) => a + b, 0) / H).toFixed(2)); if (!ok) return
  const N = q.genes.map((x, k) => [J(x), (q.snap[k + 1][0] - q.snap[k][0]) / H]), O = text.map((s, k) => [s, D.dts[k] / H]); let j = 0, more = 0
  for (let k = 0; k < O.length; k++) { let m = j; while (m < N.length && N[m][0] !== O[k][0]) m++; if (m === N.length) { if (O[k][1] > MIN) out('gone', k, O[k][0].slice(0, 110), O[k][1].toFixed(2)); more -= O[k][1]; continue }
    for (; j < m; j++) { if (N[j][1] > MIN) out('   new', j, N[j][0].slice(0, 110), N[j][1].toFixed(2)); more += N[j][1] } if (Math.abs(N[m][1] - O[k][1]) > MIN) out('changed', k, '->', m, O[k][0].slice(0, 110), O[k][1].toFixed(2), '->', N[m][1].toFixed(2)); more += N[m][1] - O[k][1]; j = m + 1 }
  for (; j < N.length; j++) { if (N[j][1] > MIN) out('   new', j, N[j][0].slice(0, 110), N[j][1].toFixed(2)); more += N[j][1] } out('more', more.toFixed(2))
}
