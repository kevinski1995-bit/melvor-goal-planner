'use strict'
/* node pl2.js <plan file> <name>: like pline.js without the steps as the page shows them (blocks): the big plans of all99m do not fit into a file of the cloud with them (250 kB) */
const fs = require('fs'), zlib = require('zlib'), [, , f, name] = process.argv; if (fs.existsSync(f)) { let d = JSON.parse(fs.readFileSync(f)); if (d.plan) d = { ...d.plan, state: d.state, goals: d.goals, pools: d.pools, name };      // SAVE1 of logic.js wraps the plan
  const s = (d.T || d.seconds) / 3600; delete d.blocks; const l = zlib.gzipSync(JSON.stringify(d), { level: 9 }).toString('base64'); console.log('PLAN', name, s.toFixed(2), l) } else console.log('no plan', name)
