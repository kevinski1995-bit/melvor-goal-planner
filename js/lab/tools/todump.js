/* node todump.js <SAVE1 file .json> <out>: a DUMP line for trace1.js, oldfix.js .. from a saved state of roam_h.js */
const fs = require('fs'), zlib = require('zlib'), [, , F, O] = process.argv, d = JSON.parse(fs.readFileSync(F)); fs.writeFileSync(O, `BAD saved ${F}\nDUMP ${zlib.gzipSync(JSON.stringify(d)).toString('base64')}\n`)
