'use strict'
/* node pline.js <plan file> <name>: the plan as one line PLAN <name> <base64 of gzip>, for lists in the cloud (back with unpl.py) */
const fs = require('fs'), zlib = require('zlib'), [, , f, name] = process.argv; if (fs.existsSync(f)) { const d = JSON.parse(fs.readFileSync(f)); console.log('PLAN', name, ((d.T || d.seconds) / 3600).toFixed(2), zlib.gzipSync(JSON.stringify(d), { level: 9 }).toString('base64')) } else console.log('no plan', name)
