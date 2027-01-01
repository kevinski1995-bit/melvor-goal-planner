module.exports = s => {
  const r = (a, b) => { if (s.split(a).length !== 2) { console.log('PRE: text', s.split(a).length - 1, a.slice(0, 60)); return } s = s.replace(a, () => b) }
  const M = n => `m.into && console.log('   AT', ${JSON.stringify('')} + '${n}', (Date.now() / 1000 % 1e5).toFixed(1), best ? (best.T / 3600).toFixed(2) + ' ' + best.genes.length : '-', 'brisk', brisk, 'long', long, 'el', el().toFixed(1)); `
  r("if (!best) for (let n = 0; n < 4 && !best && (n < 1 || el() < 15); n++)", M('tries') + "if (!best) for (let n = 0; n < 4 && !best && (n < 1 || el() < 15); n++)")
  r("const F = !old && !brisk && m.goals.length === 1 && T.firsts", M('F') + "const F = !old && !brisk && m.goals.length === 1 && T.firsts")
  r("const big = best.genes.length > 80; if (sent === Infinity && (!torn || big)) post('first')", M('big') + "const big = best.genes.length > 80; if (sent === Infinity && (!torn || big)) post('first')")
  r("const lonely = m.goals.length > 1 && P.lonely ?", M('lonely') + "const lonely = m.goals.length > 1 && P.lonely ?")
  r("for (let c = 3; el() < m.budget && me === run; c = Math.min(8, c + 1)) {", M('loop') + "for (let c = 3; el() < m.budget && me === run; c = Math.min(8, c + 1)) {")
  r("const go = (Q, g, secs, fixes = 2500) => {", M('go') + "const go = (Q, g, secs, fixes = 2500) => {")
  return require('/tmp/hp29/preR2.js')(s)
}
