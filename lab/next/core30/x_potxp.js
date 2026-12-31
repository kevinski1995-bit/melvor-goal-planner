'use strict'
const T = JSON.parse(require('fs').readFileSync(process.argv[2])); const nm = i => T.items[i].split(':')[1]; const A = T.acts.filter(a => a.skill === 7 || /Potion/.test(a.key))
const seen = new Set(); for (const a of A) { if (seen.has(a.key)) continue; seen.add(a.key); console.log(a.key.split(':')[1].padEnd(30), 'lv', a.lvl || a.level || JSON.stringify(a.req || '').slice(0, 40), 'xp', a.xp, 'inp', (a.inp || []).map(z => z[1] + ' ' + nm(z[0])).join(' + ')) } console.log(Object.keys(A[0]).join(' '))
