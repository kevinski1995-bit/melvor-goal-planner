// what the new starts do: when one begins, its plans and how it ends. SHORT=<s>: their budget
module.exports = s => {
  const r = (a, b) => { if (s.split(a).length !== 2) { console.log('PRE: text', s.split(a).length - 1, a.slice(0, 60)); return } s = s.replace(a, () => b) }
  r("if (unaided) again_.p = (again_.p || 0) + 1;", "if (unaided) again_.p = (again_.p || 0) + 1; console.log('START', turns, 'unaided', unaided, 'after', (Date.now() / 1000).toFixed(0), 's');")
  if (process.env.SHORT) r("unaided ? Math.min(240, 120 + 60 * (again_.p - 1))", "unaided ? " + process.env.SHORT)
  r("into: x => { if (x.type === 'end') z = x;", "into: x => { console.log('  INTO', x.type, x.stage || '', (Date.now() / 1000).toFixed(0), x.best ? (x.best.T / 3600).toFixed(2) : x.seconds ? (x.seconds / 3600).toFixed(2) : ''); if (x.type === 'end') z = x;")
  return s
}
