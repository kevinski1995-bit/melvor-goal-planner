'use strict'
/* rawitem.js <name,name>: what an item does, from the raw data of the game */
const fs = require('fs'), want = process.argv[2].split(',').map(s => s.replace(/^.*:/, '')), D = '/tmp/melvor_game/'
for (const f of ['melvorDemo.json', 'melvorFull.json']) { const j = JSON.parse(fs.readFileSync(D + f)), items = (j.data || j).items || []; for (const x of items) if (want.includes(x.id.replace(/^.*:/, ''))) { const y = { ...x }; for (const k of ['media', 'altMedia', 'golbinRaidExclusive', 'type', 'ignoreCompletion']) delete y[k]; console.log(f, JSON.stringify(y).slice(0, 900)) } }
