'use strict'
/* how a herb plot grows: harvests, net seeds, herbs until mastery 16, 30, 60, 90, 99; base = unlocked x total mastery / most mastery */
const T = JSON.parse(require('fs').readFileSync('/tmp/m17/js77a/tables.json')), X = T.xpt, lv = x => { let L = 1; while (L < 99 && X[L] <= x) L++; return L }, base = +(process.argv[2] || 3)
for (const [n, min, xp] of [['Garum', 90, 9], ['Sourweed', 90, 12], ['Mantalyme', 120, 16], ['Lemontyle', 150, 28], ['Oxilyme', 180, 35], ['Poraxx', 210, 48], ['Pigtayle', 210, 69], ['Barrentoe', 240, 92]]) {
  let x = 0, h = 0, herbs = 0, seeds = 0, most = 0, fx = 0, o = []; const marks = [16, 30, 45, 60, 75, 90, 99]; let next = 0; while (next < marks.length && h < 1e5) { const M = lv(x); if (M >= marks[next]) { o.push('M' + marks[next] + ': ' + h + ' harvests, ' + Math.round(herbs) + ' herbs, seeds ' + seeds.toFixed(0) + ' (most ' + most.toFixed(0) + '), Farming XP ' + Math.round(fx / 1000) + 'k'); next++; continue }
    const y = 2 * (5 + 0.4 * M), b = M > 15 ? M / 30 : 0; seeds += 2 - b; most = Math.max(most, seeds); herbs += y; fx += y * xp; x += (base + 2.4 * M) * min * 60 * y / 6000; h++ } console.log(n.padEnd(10), o.join(' | ')) }
