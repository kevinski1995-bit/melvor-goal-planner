# test copy of a dist folder that says at the end of the budget how much memory goes away with each property of the search (node --expose-gc)
import sys, shutil, os
a, b = sys.argv[1], sys.argv[2]
assert not os.path.exists(b); shutil.copytree(a, b)
p = b + '/worker.js'; s = open(p).read()
W = r'''
const MEMDROP = (P, more) => { const mb = () => globalThis.MEMU(); let was = mb(); console.log('MEM all', was.toFixed(0), 'MB'); const R = []
  const cut = (n, f) => { let z = ''; try { z = f() } catch (e) { z = String(e).slice(0, 40) } const now = mb(); R.push([n, was - now, z]); was = now }
  for (const [n, f] of more) cut(n, f)
  for (const k of Object.keys(P)) { const v = P[k]; if (v === null || typeof v !== 'object' || k === 'T') continue; const n = v instanceof Map || v instanceof Set ? v.size : Array.isArray(v) ? v.length : v instanceof WeakMap ? 1e3 : 0; if (n < 60 && n !== 0) continue; if (n === 0 && !(Object.keys(v).length > 3)) continue; cut(k, () => { P[k] = null; return n }) }
  R.sort((a, b) => b[1] - a[1]); for (const x of R.slice(0, 30)) console.log('MEM ', x[1].toFixed(1).padStart(7), 'MB', x[0], x[2]); console.log('MEM left', was.toFixed(0), 'MB') }
'''
s = W + s
x = "if (me === run) post('done'); if (m.quiet) return"; assert s.count(x) == 1
s = s.replace(x, "try { MEMDROP(P, [['best.snap', () => { best.snap = null; return '' }], ['lines', () => { P.lines = null; return '' }], ['mill', () => { P.mill = null; return '' }], ['T.firsts', () => { T.firsts = null; return '' }], ['seeds', () => { for (const k in seeds) delete seeds[k]; return '' }]]) } catch (e) { console.log('MEM failed', e && e.stack || e) } if (me === run) post('done'); if (m.quiet) return")
open(p, 'w').write(s)
