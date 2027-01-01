/* does the worker play with the same tables as the tools? Every part of T against WT (after both cores have been made) */
module.exports = ({ WT, out, T }) => {
  const S = v => JSON.stringify(v, (k, x) => x instanceof Map ? [...x] : x instanceof Set ? [...x] : ArrayBuffer.isView(x) ? Array.from(x) : typeof x === 'number' && !Number.isInteger(x) ? +x.toPrecision(9) : x)
  for (const k of new Set([...Object.keys(T), ...Object.keys(WT)])) { if (k === 'firsts') continue; const a = T[k], b = WT[k]; if (S(a) === S(b)) continue
    if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) { let n = 0; const ex = [], by = {}; a.forEach((x, i) => { const y = b[i]; if (S(x) === S(y)) return; n++; if (x && typeof x === 'object' && !Array.isArray(x)) for (const f of new Set([...Object.keys(x), ...Object.keys(y)])) if (S(x[f]) !== S(y[f])) { by[f] = (by[f] || 0) + 1; if (ex.length < 6) ex.push((x.key || x.id || i) + '.' + f + ': ' + String(S(x[f])).slice(0, 70) + ' <> ' + String(S(y[f])).slice(0, 70)) } else ; else if (ex.length < 6) ex.push(i + ': ' + String(S(x)).slice(0, 60) + ' <> ' + String(S(y)).slice(0, 60)) }); out('DIFF', k, n, 'of', a.length, JSON.stringify(by), ex.join(' | ')) }
    else out('DIFF', k, typeof a, Array.isArray(a) ? a.length : '', Array.isArray(b) ? b.length : '', String(S(a)).slice(0, 80), '<>', String(S(b)).slice(0, 80)) }
  out('DIFF end')
}
