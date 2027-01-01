/* PRE= for firstly.js: premix12 and every move of strive that took its turn: [J] clock move was -> now seconds (from the worker's `note`) */
module.exports = s => { s = require('./premix15.js')(s); const a = "const note = (m, was, q, t) => {"; const n = s.split(a).length - 1; if (n !== 1) console.log('[J] pattern', n)
  return s.replace(a, () => a + " (globalThis.J0 ||= Date.now()); console.log('[J] ' + (Date.now() / 1000 % 1e5).toFixed(1) + ' ' + m + ' ' + (was / 3600).toFixed(2) + ' -> ' + (q / 3600).toFixed(2) + ' ' + ((now() - t) / 1000).toFixed(2) + ' s');") }
