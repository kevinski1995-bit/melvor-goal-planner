# test copy of a dist folder that says at the end of the budget which plans the search still holds on to, and how many states of its own each of them has
import sys, shutil, os
a, b = sys.argv[1], sys.argv[2]
assert not os.path.exists(b); shutil.copytree(a, b)
p = b + '/worker.js'; s = open(p).read()
W = r'''
const HELD = (P, best) => { const seen = new Set(), states = new Set(), rows = [], mb = n => (n * 28e3 / 1048576).toFixed(1); const own = p => { let n = 0; for (const z of p.snap || []) if (z && z[1] && !states.has(z[1])) { states.add(z[1]); n++ } return n }; rows.push(['best', best.genes.length, own(best)])
  const go = (o, path, d) => { if (o === null || typeof o !== 'object' || seen.has(o) || d > 6) return; seen.add(o); if (o.genes && o.snap) { rows.push([path, o.genes.length, own(o)]); return } if (ArrayBuffer.isView(o)) return; if (o instanceof Map) { let k = 0; for (const [a, v] of o) { if (k++ > 3000) break; go(a, path + '<k>', d + 1); go(v, path + '<' + (typeof a === 'string' ? a : '') + '>', d + 1) } return } if (o instanceof Set) { for (const v of o) go(v, path + '{}', d + 1); return }
    if (Array.isArray(o)) { if (typeof o[0] === 'number') return; let k = 0; for (const v of o) { if (k++ > 3000) break; go(v, path + '[]', d + 1) } return } for (const k of Object.keys(o)) if (k !== 'T' && k !== 'start_') go(o[k], path + '.' + k, d + 1) }
  for (const k of Object.keys(P)) if (k !== 'T' && k !== 'start_') go(P[k], k, 0); rows.sort((a, b) => b[2] - a[2]); console.log('HELD', rows.length, 'plans', states.size, 'states', mb(states.size), 'MB'); const M = new Map(); for (const [w, g, n] of rows) { const m = M.get(w) || [0, 0]; m[0]++; m[1] += n; M.set(w, m) } for (const [w, [c, n]] of [...M].sort((a, b) => b[1][1] - a[1][1]).slice(0, 24)) console.log('HELD ', w, 'plans', c, 'own states', n, mb(n), 'MB') }
'''
s = W + s
x = "if (me === run) post('done'); if (m.quiet) return"; assert s.count(x) == 1
s = s.replace(x, "try { HELD(P, best) } catch (e) { console.log('HELD failed', e && e.stack || e) } if (me === run) post('done'); if (m.quiet) return")
open(p, 'w').write(s)
