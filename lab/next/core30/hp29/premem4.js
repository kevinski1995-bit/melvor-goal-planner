// heap snapshot after the first new start that took over (small goals), to see what still holds the old search object
const v8 = require('v8')
globalThis.snapP = () => { const f = '/tmp/hp29/heap1.heapsnapshot'; v8.writeHeapSnapshot(f); console.log('SNAP', require('fs').statSync(f).size / 1e6); process.exit(0) }
module.exports = c => { const r = (a, b) => { if (c.split(a).length !== 2) throw new Error(a); c = c.replace(a, b) }
  r('super(T, goal); this.under = !!root;', 'super(T, goal); this.mark_ = "search" + (globalThis.nP = (globalThis.nP || 0) + 1); this.under = !!root;')
  r('if (!z || !z.best || !(z.best.T < 0.99 * best.T) || !(whole_(z.P, z.best) < 0.995 * whole_(P, best))) return', 'if (!z || !z.best) return; console.log("SWAP", P.mark_, "->", z.P.mark_)')
  r("if (me !== run) return; next = n + 9;", "if (me !== run) return; console.log('NOW', P.mark_); await new Promise(r => setImmediate(r)); globalThis.gc(); await new Promise(r => setImmediate(r)); globalThis.gc(); globalThis.snapP(); next = n + 9;")
  return c }
