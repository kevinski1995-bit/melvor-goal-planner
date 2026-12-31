'use strict'
/* IT=60: stock of an item before and after the steps that change it by more than LEAST= */
module.exports = ({ P, p, T, out, H, nm }) => { for (const i of process.env.IT.split(',').map(Number)) { out(T.items[i]); p.genes.forEach((x, k) => { const a = p.snap[k][1].items[i], b = p.snap[k + 1][1].items[i]; if (Math.abs(b - a) >= +(process.env.LEAST || 1)) out('  ', String(k).padStart(4), (p.snap[k][0] / H).toFixed(1).padStart(6), ((p.snap[k + 1][0] - p.snap[k][0]) / H).toFixed(2).padStart(6) + ' h', nm(x).slice(0, 60).padEnd(60), a.toFixed(1), '->', b.toFixed(1)) }) } }
