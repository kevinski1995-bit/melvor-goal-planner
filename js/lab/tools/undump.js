'use strict'
/* undump.js <log> <out case json> <out state json>: the DUMP line of a run as a case for logic.js */
const fs = require('fs'), zlib = require('zlib'), l = fs.readFileSync(process.argv[2], 'utf8').split('\n').find(x => /DUMP H4s/.test(x)), z = JSON.parse(zlib.gunzipSync(Buffer.from(l.replace(/^.*DUMP /, '').trim(), 'base64')))
console.log(Object.keys(z).join(' '), JSON.stringify(z.goals).slice(0, 600), JSON.stringify(z.pools || null).slice(0, 100)); fs.writeFileSync(process.argv[4], JSON.stringify({ state: z.state })); fs.writeFileSync(process.argv[3], JSON.stringify([[process.argv[4], z.goals, ...(z.pools ? [z.pools] : [])]]))
