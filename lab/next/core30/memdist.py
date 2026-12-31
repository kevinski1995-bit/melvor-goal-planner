# test copy of a dist folder that says at the end of the budget what holds the memory (per property of the search)
import sys, shutil, os
a, b = sys.argv[1], sys.argv[2]
assert not os.path.exists(b); shutil.copytree(a, b)
p = b + '/worker.js'; s = open(p).read()
W = r'''
const MEMWALK = (name, roots, seen = new Set()) => {
  const size = (o) => {      // bytes of everything that hangs on o and was not counted yet
    let sum = 0, n = 0; const l = [o]; while (l.length) { const x = l.pop(); const t = typeof x; if (t === 'string') { if (x.length > 8 && !seen.has(x)) { seen.add(x); sum += 16 + x.length } continue } if (t === 'number') { continue } if (x === null || t !== 'object' && t !== 'function') continue; if (seen.has(x)) continue; seen.add(x); n++
      if (ArrayBuffer.isView(x)) { sum += 100 + x.byteLength; continue }
      if (Array.isArray(x)) { sum += 32 + 8 * x.length; if (typeof x[0] !== 'number' || typeof x[x.length - 1] !== 'number') for (const y of x) l.push(y); continue }
      if (x instanceof Map) { sum += 64 + 48 * x.size; for (const [k, v] of x) { l.push(k); l.push(v); if (typeof v === 'number' && v % 1) sum += 16 } continue }
      if (x instanceof Set) { sum += 64 + 32 * x.size; for (const k of x) l.push(k); continue }
      if (t === 'function') { sum += 64; continue }
      const K = Object.keys(x); sum += 24 + 8 * K.length; for (const k of K) { const v = x[k]; if (typeof v === 'number') { if (v % 1) sum += 16 } else l.push(v) }
    } return [sum, n] }
  const R = []; for (const [w, o] of roots) for (const k of Object.keys(o)) { const v = o[k]; if (v === null || typeof v !== 'object') continue; const [z, n] = size(v); R.push([w + '.' + k, z, n, v.size ?? v.length ?? '']) }
  R.sort((a, b) => b[1] - a[1]); const all = R.reduce((s, x) => s + x[1], 0); console.log('MEM', name, 'counted', (all / 1048576).toFixed(0), 'MB, heap', ((globalThis.process ? process.memoryUsage().heapUsed : 0) / 1048576).toFixed(0))
  for (const x of R.slice(0, 45)) console.log('MEM  ', (x[1] / 1048576).toFixed(1).padStart(7), 'MB', x[0], x[2], 'objects', x[3])
}
'''
s = W + s
x = "if (me === run) post('done'); if (m.quiet) return"; assert s.count(x) == 1
s = s.replace(x, "if (globalThis.gc) globalThis.gc(); MEMWALK('end', [['T', T], ['P', P], ['best', { best }], ['C', C]]); if (me === run) post('done'); if (m.quiet) return")
open(p, 'w').write(s)
