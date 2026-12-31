module.exports = ({ d, I, WT, WC, H, goalOf, out, T, fs }) => {
  require('/tmp/m17/playb.js')({ d, I, WT, WC, H, goalOf, out: () => { }, T, fs }); const { P, p } = globalThis.pb_, k = +process.env.K, g = p.genes[k], [t, s0] = p.snap[k], a = P.act(g.a)
  out('gene', JSON.stringify(d.plan.genes[k]), 'needs', JSON.stringify((a.inp || a.in || []).map(z => [T.items[z[0]], z[1]])), 't', (t / H).toFixed(3))
  for (const u of (process.env.US || '1500.9,1655.94,1700,2000,3000,5000,10000,30000').split(',').map(Number)) {
    const st = P.copy(s0); st.cm = undefined; st.ok = 0; const x = { ...g, u: ['sec', g.u[1], u, ...g.u.slice(3)] }; let t2 = NaN, why = ''; try { t2 = P.play(st, t, x, k, Infinity, null) } catch (e) { why = [e.kind, T.items[e.what] || e.what, e.amt].join(' ') }
    const diff = []; for (let i = 0; i < P.nI; i++) if (Math.abs(st.items[i] - s0.items[i]) > 0.01) diff.push(T.items[i].replace(/melvor\w:/, '') + ' ' + s0.items[i].toFixed(1) + '>' + st.items[i].toFixed(1)); const o = st.fm.o, o0 = s0.fm.o, l = []; for (let z = o; z && z !== o0; z = z[0]) l.push([T.items[z[1]].slice(8), z[2].toFixed(1), z[3], ((z[4]) / H).toFixed(2), (z[5] / H).toFixed(2), (z[6] / H).toFixed(2)].join('/'))
    out('u', u, 'dt', (t2 - t).toFixed(1), why, diff.join(', ').slice(0, 300), '| harvests', l.join(' '))
  }
}
