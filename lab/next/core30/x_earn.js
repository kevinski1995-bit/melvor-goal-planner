'use strict'
/* everything P.earners finds at the start: GP per hour after costs */
module.exports = ({ P, p, T, out, H }) => { const st = p.snap[0][1]; P.src(st, 'gp'); const E = P.earners(st).slice().sort((a, b) => a[1] - b[1]); out(E.length, 'ways'); for (const z of E.slice(0, 40)) out((3.6 / z[1]).toFixed(1).padStart(7) + 'k/h', z[0].key.replace(/melvor\w:/g, ''), z[3] ? 'with ' + z[0].combos[z[3]].name : '', (z[0].inp || []).length ? '| uses ' + z[0].inp.map(y => T.items[y[0]].split(':').pop() + 'x' + y[1]).join(',') : '') }
