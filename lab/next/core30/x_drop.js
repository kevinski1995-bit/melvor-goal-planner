'use strict'
/* x_drop.js <state.json> <out.json> <js/> <goals case json> <seed> [free]: takes kinds out of an impossible state (more kinds than places) until all of them fit, `free` places are left */
const fs = require('fs'), [, , F, O, J, CF, SEED = 1, FREE = 0] = process.argv, { Search } = require(J + 'search.js'), { Conv } = require(J + 'convert.js'); void Conv
const z = JSON.parse(fs.readFileSync(F)), T = JSON.parse(fs.readFileSync(J + 'tables.json')); let x = +SEED * 7919 % 2147483647; const R = () => (x = x * 48271 % 2147483647) / 2147483647
const st = z.state; void Search; console.log('kinds', Object.keys(st.items).length, 'bank', st.bank); const l = Object.keys(st.items).filter(i => /^melvor/.test(i)); console.log(l.map(i => i.split(':').pop() + ':' + Math.round(st.items[i])).join(' ').slice(0, 3000)); void O; void FREE; void R; void T; void CF
