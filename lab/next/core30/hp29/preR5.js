// as preR4, and what publish does in the new start, call by call
module.exports = s => {
  const i = s.indexOf('publish = (stage) => {'), j = s.indexOf('roomy: !!grace, rough, elapsed: el() })', i); let t = s.slice(i, j)
  for (const k of ['upfront', 'roomy', 'groom', 'quickpay', 'serial', 'secure', 'knit', 'glue', 'herd', 'honest', 'trimmed', 'repair', 'plan', 'regain']) t = t.replace(new RegExp('\\bP\\.' + k + '\\(', 'g'), `T_(P, m, '${k}', `)
  t = t.replace('publish = (stage) => {', "publish = (stage) => { const T_ = (P, m, k, ...a) => { const t0 = Date.now(), z = P[k](...a), d = Date.now() - t0; if (m.into) console.log('      ', stage, k, (d / 1000).toFixed(2)); return z };")
  s = s.slice(0, i) + t + s.slice(j)
  return require('/tmp/hp29/preR4.js')(s)
}
