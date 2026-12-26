// first20.js <worker plan.json> [n] [from]: the first steps as the mod shows them (time, length, step)
const d = JSON.parse(require('fs').readFileSync(process.argv[2])), n = +process.argv[3] || 25, a = +process.argv[4] || 0
const f = b => b.slots ? 'SLOTS ' + b.slots + ' (' + (b.gp | 0) + ' GP)' : (b.k + ' ' + (b.own || b.item || b.act || b.dungeon || '') + ' ' + JSON.stringify(b.cond || b.qty || '') + (b.tabs && b.tabs.length ? ' tabs ' + b.tabs.length : '') + (b.pot ? ' pot ' + b.pot : '')).replace(/melvor[DF]:/g, '').slice(0, 170)
d.blocks.slice(a, a + n).forEach((b, k) => console.log(String(k + a + 1).padStart(3), (b.t / 3600).toFixed(2).padStart(7) + 'h', ((b.dt || 0) < 90 ? (b.dt || 0).toFixed(0) + 's' : ((b.dt || 0) / 60).toFixed(0) + 'm').padStart(6), f(b)))
