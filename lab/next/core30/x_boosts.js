'use strict'
module.exports = ({ T, out }) => { const seen = {}; T.boosts.forEach((b, g) => { const k = b.kind; (seen[k] ||= []).push(g) }); for (const k in seen) { out(k, seen[k].length); for (const g of seen[k].slice(0, +process.env.N || 6)) out('   ', JSON.stringify(T.boosts[g], (kk, v) => typeof v === 'object' && v && kk === 'mods' ? v : v).slice(0, 260)) } }
