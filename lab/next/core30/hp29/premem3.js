// like premem2.js, and which search objects (class Planner) are still alive after a full collection: number, seconds since the start at which each was made, entries of its Maps
const refs = []; let n_ = 0; const t00 = Date.now()
globalThis.regP = o => { refs.push([++n_, Math.round((Date.now() - t00) / 1000), new WeakRef(o)]) }
globalThis.memMB = () => { const m = process.memoryUsage(); return Math.round(m.heapUsed / 1e6) + ' MB, outside ' + Math.round(m.external / 1e6) + ', all ' + Math.round(m.rss / 1e6) }
globalThis.aliveP = () => { const l = []; for (const [n, t, r] of refs) { const o = r.deref(); if (!o) continue; let e = 0, big = []; for (const k of Object.keys(o)) { const v = o[k]; const z = v instanceof Map || v instanceof Set ? v.size : Array.isArray(v) ? v.length : 0; e += z; if (z > 20000) big.push(k + ':' + z) } l.push('#' + n + '@' + t + 's ' + e + (big.length ? ' (' + big.slice(0, 6).join(' ') + ')' : '')) } return n_ + ' made, alive ' + l.length + ': ' + l.slice(-12).join(' | ') }
module.exports = c => { const r = (a, b) => { if (c.split(a).length !== 2) throw new Error(a); c = c.replace(a, b) }, say = s => `{ await new Promise(r => setImmediate(r)); globalThis.gc(); await new Promise(r => setImmediate(r)); globalThis.gc(); console.log('HEAP', '${s}', globalThis.memMB(), globalThis.aliveP()) }`
  r('super(T, goal); this.under = !!root;', 'super(T, goal); globalThis.regP(this); this.under = !!root;')
  r("milled = null; slack = 1 / share - 1;", say('before') + " milled = null; slack = 1 / share - 1;"); r("if (me !== run) return; reserve(kept[0]);", "if (me !== run) return; " + say('end') + " reserve(kept[0]);"); r("if (me !== run) return; next = n + 9;", "if (me !== run) return; " + say('after') + " next = n + 9;")
  return c }
