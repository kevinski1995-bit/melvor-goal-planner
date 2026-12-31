'use strict'
const v8 = require('v8'), L = (process.env.SNAPS || '20').split(',').map(Number); let t0 = 0, n = 0
globalThis.SNAPIT = () => { const u = process.cpuUsage(), t = (u.user + u.system) / 1e6; if (!t0) t0 = t; if (n < L.length && t - t0 > L[n]) { const f = `${process.env.SNAPTO}_${L[n]}.heapsnapshot`; n++; const h = process.memoryUsage().heapUsed / 1048576; v8.writeHeapSnapshot(f); console.log('SNAP', f, 'after', (t - t0).toFixed(0), 's of CPU, heap before', h.toFixed(0), 'MB'); if (n === L.length && process.env.SNAPEND) process.exit(0) } }
