'use strict'
process.on('exit', () => { for (const z of globalThis.STORES || []) if (z.h + z.m > 1000) console.log('STORE max', z.max, 'now', z.a.size, z.b.size, 'found', z.h, 'in the older half', z.g, 'missed', z.m, 'per 1000', (1000 * z.m / (z.h + z.g + z.m)).toFixed(1)) })
