// psum.js <o_*.json> [min hours]: the long blocks of a worker's plan, with tablets
const r = JSON.parse(require('fs').readFileSync(process.argv[2])), h = +process.argv[3] || 1, B = r.plan.blocks; let small = 0, n = 0
const nm = s => String(s).replace(/melvor[A-Za-z]*:/g, '')
for (const b of B) { const d = (b.dt || 0) / 3600; if (d < h) { small += d; n++; continue } console.log(((b.t || 0) / 3600).toFixed(1).padStart(6), d.toFixed(1).padStart(6), b.k, nm(b.act || b.item || (b.own && b.own.join(',')) || '?').slice(0, 34).padEnd(34), nm(b.money ? 'GP ' : '') + (b.cond ? nm(JSON.stringify(b.cond)).slice(0, 70) : ''), nm((b.tabs || b.fams || b.tab || []).toString()).slice(0, 50), nm((b.gear || []).filter(g => /Gloves|Ring|Cape|Amulet/.test(g)).join(',')).slice(0, 60)) }
console.log('shorter ones:', n, 'steps', small.toFixed(1), 'h, all', (r.plan.seconds / 3600).toFixed(1), 'keys', Object.keys(B.find(b => b.k === 'do') || {}).join(' ').slice(0, 300))
