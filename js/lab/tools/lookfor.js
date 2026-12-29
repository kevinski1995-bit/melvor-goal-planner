const fs = require('fs'), [, , F, TXT] = process.argv, d = JSON.parse(fs.readFileSync(F)), g = d.genes || d.plan.genes, b = d.plan && d.plan.blocks; const s = d.state; console.log('goals', JSON.stringify(d.goals), 'k', d.k, 'state has', s.items && s.items[Object.keys(s.items).find(k => k.endsWith(':' + TXT))], 'genes', g.length)
g.forEach((x, k) => { if (JSON.stringify(x).includes(TXT)) console.log(k, JSON.stringify(x).slice(0, 200)) })
if (b) b.forEach((x, k) => { if (JSON.stringify(x).includes(TXT)) console.log('block', k, JSON.stringify(x).slice(0, 300)) })
