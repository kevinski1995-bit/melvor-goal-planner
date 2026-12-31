'use strict'
/* node --expose-gc membase.js <dist/>: what holds the memory of a worker right after it has started (before any search): takes the parts of the tables away one after the other */
const fs = require('fs'), D = process.argv[2], mb = () => { global.gc(); global.gc(); return process.memoryUsage().heapUsed / 1048576 }; let src = fs.readFileSync(D + 'worker.js', 'utf8'); const at = src.lastIndexOf('self.onmessage = e =>'); src = src.slice(0, at) + 'self.api = { get T() { return T }, get C() { return C }, get seeds() { return seeds } }; ' + src.slice(at)
const self = { postMessage(m) { if (m.type === 'meta') setTimeout(go, 200) } }; let was = 0; console.log('empty', mb().toFixed(1)); new Function('self', 'VAR', 'setInterval', src)(self, '', () => { }); src = null; console.log('code', mb().toFixed(1))
self.onmessage({ data: { type: 'init', tables: JSON.parse(fs.readFileSync(D + 'tables.json')), seeds: JSON.parse(fs.readFileSync(D + 'seeds.json')) } })
function go() {
  const { T } = self.api, R = []; was = mb(); console.log('started', was.toFixed(1)); const cut = (n, f) => { f(); const now = mb(); R.push([n, was - now]); was = now }
  const F = ['combos', 'sets', 'gear', 'drops', 'fams', 'reqs', 'boost', 'out', 'inp', 'auniq', 'pool', 'mast', 'gen', 'hit', 'use']; for (const f of F) cut('acts.' + f, () => { for (const a of T.acts) if (a && a[f]) a[f] = null })
  const left = {}; for (const a of T.acts) for (const k in a) if (a[k] && typeof a[k] === 'object') left[k] = (left[k] || 0) + 1; console.log('other lists of acts', Object.entries(left).sort((a, b) => b[1] - a[1]).slice(0, 20).map(x => x.join(':')).join(' '))
  for (const k of Object.keys(T)) if (T[k] && typeof T[k] === 'object') cut(k, () => { T[k] = null }); try { cut('seeds', () => { const s = self.api.seeds; for (const k in s) delete s[k] }) } catch (e) { console.log(e.message) } R.sort((a, b) => b[1] - a[1]); for (const [n, x] of R.slice(0, 26)) console.log(x.toFixed(1).padStart(7), n); console.log('left', was.toFixed(1)); if (process.env.SNAP) require('v8').writeHeapSnapshot(process.env.SNAP); process.exit(0)
}
