// like premem4.js for a large case: the big caches of every search object are emptied first, so that the snapshot stays small
const v8 = require('v8'), refs = []
globalThis.regP = o => { o.mark_ = 'S' + String(refs.length + 1).padStart(3, '0'); refs.push(new WeakRef(o)) }
globalThis.stripP = () => { const l = []; for (const r of refs) { const o = r.deref(); if (!o) continue; l.push(o.mark_); for (const k of Object.keys(o)) { const v = o[k]; if ((v instanceof Map || v instanceof Set) && v.size > 300 || Array.isArray(v) && v.length > 3000) o[k] = null } } console.log('ALIVE', refs.length, l.join(' ')) }
globalThis.snapP = () => { const f = '/tmp/hp29/heap2.heapsnapshot', m = process.memoryUsage().heapUsed / 1e6; console.log('HEAP', Math.round(m)); if (m > 450) { console.log('too large'); process.exit(0) } v8.writeHeapSnapshot(f); console.log('SNAP', require('fs').statSync(f).size / 1e6); process.exit(0) }
module.exports = c => { const r = (a, b) => { if (c.split(a).length !== 2) throw new Error(a); c = c.replace(a, b) }
  r('super(T, goal); this.under = !!root;', 'super(T, goal); globalThis.regP(this); this.under = !!root;')
  r('if (!z || !z.best || !(z.best.T < 0.99 * best.T) || !(whole_(z.P, z.best) < 0.995 * whole_(P, best))) return', 'if (!z || !z.best) return; console.log("SWAP", P.mark_, "->", z.P.mark_)')
  r("if (me !== run) return; next = n + 9;", "if (me !== run) return; console.log('NOW', P.mark_); best = null; globalThis.stripP(); await new Promise(r => setImmediate(r)); globalThis.gc(); await new Promise(r => setImmediate(r)); globalThis.gc(); globalThis.snapP(); next = n + 9;")
  return c }
