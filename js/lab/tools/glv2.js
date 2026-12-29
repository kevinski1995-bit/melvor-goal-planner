const { load } = require('/tmp/m17/wk.js'), fs = require('fs'), H = 3600, all = JSON.parse(fs.readFileSync('/tmp/m17/ev/goalsq.json')), [, , D, name, file, hour] = process.argv
;(async () => { const { P, from, T } = await load(D, all[name], undefined, 1800, 5), d = JSON.parse(fs.readFileSync(file)); let p = P.plan(from(d.genes)); P.estimate(); P.repair(p, Infinity, 0, 80)
  let k = 0; while (k < p.snap.length - 1 && p.snap[k][0] < hour * H) k++; const st = p.snap[k][1]; P.quote(st)
  for (const [i, g] of P.glove) console.log(i, T.items[i], JSON.stringify(g).slice(0, 80), 'in stock', st.items[i], 'price now', P.glovePrice(st, i))
  const l = P.src(st, 'gp').filter(z => z[2].every(q => P.has(st, q)) && /_Ore/.test(z[0].key) && !z[0].key.includes('&')).sort((a, b) => a[1] - b[1]).slice(0, 8)
  for (const z of l) { const a = z[0], c = z[3] || 0, r = P.rec(st, a, c, []), q = P.rec(st, a, 0, []), v = r => { let s = 0; for (let j = 0; j < r.n; j++) if (!P.glove.has(r.it[j])) s += r.iq[j] * (P.mat[r.it[j]] || 0); return (s * H).toFixed(0) }, u = r => { for (let j = 0; j < r.n; j++) if (P.glove.has(r.it[j])) return (r.iq[j] * H).toFixed(0) + ' charges/h'; return 'no gloves' }
    console.log((1 / z[1] * H).toFixed(0).padStart(9), 'GP/h', a.key, c, 'value()', (P.value(r) * H).toFixed(0), 'goods', v(r), u(r), '| variant 0: value()', (P.value(q) * H).toFixed(0), 'goods', v(q), u(q)) }
  process.exit() })()
