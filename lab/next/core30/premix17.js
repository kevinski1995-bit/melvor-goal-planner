/* PRE= for firstly.js: as premix16, and the first joined lists of the derby go to files as they are before the fit: DUMPG=<prefix> */
const fs = require('fs'), G = require('/tmp/m17/premix16.js')
globalThis.DUMPG = (n, g) => { if (process.env.DUMPG) fs.writeFileSync(process.env.DUMPG + n + '.json', JSON.stringify(g)) }
module.exports = s => { s = G(s); const a = "if (!g) continue; const z = { g, S: this.offer(), p: null, t: 0 };", n = s.split(a).length - 1; if (n !== 1) console.log('[X] pattern', n); return s.replace(a, () => "if (!g) continue; globalThis.DUMPG(l.length, g.map(x => x.k === 'do' && x.a !== 'AGI' && this.act(x.a).kind === 'combat' ? { ...x, vn: this.vars[x.c || 0].name } : x)); const z = { g, S: this.offer(), p: null, t: 0 };") }
