/* PRE= for firstly.js/msgrun.js: what every part of fray (the moves for fights) brings and costs: lines [FR] <move> <seconds> <hours before> <gain %> <clock>; for jobs of strive lines [JB] */
module.exports = s => {
  const r = (a, b) => { if (s.split(a).length !== 2) console.log('[FR] pattern not found once', a.slice(0, 60), s.split(a).length - 1); else s = s.replace(a, () => b) }
  r("() => this[m](p, Math.min(d, left))), s = this.score(q)", "() => this[m](p, Math.min(d, left))), s = this.score(q); console.log('[FR]', m, ((Date.now() - t) / 1000).toFixed(1), (was / 3600).toFixed(1), (100 * (1 - s / was)).toFixed(2), (performance.now() / 1000).toFixed(0), this.vied ? 'done' : 'more')")
  r("const note = (m, was, q, t) => { const c = S.count[m] ||= [0, 0, 0];", "const note = (m, was, q, t) => { console.log('[JB]', m, ((now() - t) / 1000).toFixed(1), (was / 3600).toFixed(1), (100 * (1 - q / was)).toFixed(2), (performance.now() / 1000).toFixed(0)); const c = S.count[m] ||= [0, 0, 0];")
  return s
}
