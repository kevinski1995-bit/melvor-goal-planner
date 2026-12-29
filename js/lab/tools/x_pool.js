'use strict'
const fs = require('fs'); const f = process.argv[2], d = JSON.parse(fs.readFileSync(f)); console.log(Object.keys(d).join(' ').slice(0, 300)); const g = d.genes || d.best?.genes || d.plan?.genes; console.log('T', (d.T || d.best?.T || d.t || 0) / 3600, 'genes', g?.length); for (const x of (g || []).slice(-(+process.argv[3] || 40))) console.log(JSON.stringify(x).slice(0, 160))
