'use strict'
/* node mkfarm.js <state.json> <out.json> [plots] [mastery] [level]: a rebuilt state with what SEMI Auto Farming tells (T.farm), from the rules of the game */
const fs = require('fs'), [inp, out, plots = 6, M = 1, lvl = 64] = process.argv.slice(2), s = JSON.parse(fs.readFileSync(inp)), T = JSON.parse(fs.readFileSync('/tmp/m17/js77a/tables.json')), X = L => T.xpt[L - 1]
const H = [['melvorD:Garum', 1, 90, 9], ['melvorD:Sourweed', 15, 90, 12], ['melvorD:Mantalyme', 25, 120, 16], ['melvorD:Lemontyle', 35, 150, 28], ['melvorD:Oxilyme', 50, 180, 35], ['melvorF:Poraxx', 60, 210, 48], ['melvorF:Pigtayle', 70, 210, 69], ['melvorF:Barrentoe', 80, 240, 92]]
const m = +M, surv = m >= 50 ? 1 : 0.5 + 0.5, y = (5 + 0.4 * m) * (m >= 99 ? 1.2 : 1) * 2 * surv
const st = s.state || s; st.farm = { on: true, free: Array.from({ length: +plots }, () => 0), level: +lvl, xp: X(+lvl), more: [], ready: [], grow: H.map(([h, L, min]) => ({ item: h + '_Herb', seed: h + '_Seed', per: 2, yield: y, ms: min * 60000 * (m >= 99 ? 0.9 : 1), level: L, back: m > 15 ? m / 30 : 0, mxp: m > 1 ? X(m) : 0 })) }
fs.writeFileSync(out, JSON.stringify(s)); console.log(out, 'plots', plots, 'yield', y, Object.keys(st.items).filter(k => /_Seed$/.test(k)).map(k => k.split(':')[1] + ' ' + st.items[k]).join(', ').slice(0, 300))
