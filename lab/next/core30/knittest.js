'use strict'
/* node knittest.js <dist/>: `pair` and `knitted` of the worker (pmc179) on small lists and on random ones: own and other come from a base by random changes at different places; the result must hold both */
const fs = require('fs'), s = fs.readFileSync(process.argv[2] + 'worker.js', 'utf8'), a = s.indexOf('    const pair = (a, b) =>'), b = s.indexOf('    const join = () => {', a), f = new Function('pasts', 'self', s.slice(a, b) + '\nreturn { pair, knitted }')
const t = (base, own, other, want) => { const r = f([base], {}).knitted(own, other), g = r && r[0].join(' '); console.log(g === want ? 'ok ' : 'NO ', JSON.stringify(r)) }
const l = x => x.split(' '); t(l('a b c d e'), l('a x c d e'), l('a b c y e f'), 'a x c y e f'); t(l('a b c d e'), l('b c d e'), l('a b c d'), 'b c d'); t(l('a b c d e'), l('a b c d e z'), l('q a b c d e'), 'q a b c d e z'); t(l('a b c d e'), l('a b x c d e'), l('a b y c d e'), undefined); t(l('a b c d e f g h'), l('a c d e f b g h'), l('a b c d E f g h'), 'a c d E f b g h')
let R = 7, bad = 0; const rnd = n => (R = (R * 1103515245 + 12345) % 2147483648) % n; let ms = 0
for (let n = 0; n < 300; n++) {
  const N = 20 + rnd(300), base = Array.from({ length: N }, (_, i) => 'g' + rnd(3 * N) + (rnd(5) ? '' : '')), marks = [], own = [], other = [], want = []; let last = 0      // 0 nobody, 1 own, 2 other: changes at least two places apart when they are of different sides
  for (let i = 0; i < N; i++) { const x = base[i], w = rnd(12), side = 1 + rnd(2); if (w > 2 || i - last < 3) { own.push(x); other.push(x); want.push(x); continue } last = i; const y = w === 0 ? [] : w === 1 ? ['n' + n + '_' + i] : [x, 'm' + n + '_' + i]; (side === 1 ? own : other).push(...y); (side === 1 ? other : own).push(x); want.push(...y) }
  const t0 = performance.now(), r = f([base], {}).knitted(own, other); ms += performance.now() - t0; const g = (r ? r[0] : other).join(' '); if (g !== want.join(' ') && !(r && r[2])) { bad++; if (bad < 4) console.log('NO', n, N, r && r.slice(1)) }
}
console.log(300 - bad, 'of 300 random ones right,', (ms / 300).toFixed(1), 'ms each')
