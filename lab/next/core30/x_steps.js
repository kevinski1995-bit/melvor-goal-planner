'use strict'
/* the steps of a plan as show.js prints them, also for plans saved without blocks: MIN= h, GREP= part of the name; the gear only with GEAR=1 */
module.exports = ({ P, p, T, I, out, H }) => {
  const B = I.show(P, p), blocks = B.blocks || B, n = s => String(s || '').replace(/melvor\w*:/g, '').replace(/Summoning_Familiar_/g, ''), min = +(process.env.MIN || 0.5), re = process.env.GREP ? new RegExp(process.env.GREP) : null
  blocks.forEach((x, i) => { if (x.k === 'buy') return; const d = (x.dt || 0) / H; if (d < min) return; const c = x.cond || {}, s = `${String(i).padStart(4)} ${(x.t / H).toFixed(2).padStart(7)} ${d.toFixed(2).padStart(6)} ${n(x.act || x.k)}${(x.tabs || []).length ? ' [' + n(x.tabs.join('+')) + ']' : ''}${x.pot ? ' {' + n(x.pot) + '}' : ''} ${x.money ? '[GP] ' : ''}${n(c.t)} ${n(c.item || c.skill || '')} ${c.qty || c.level || c.gp || ''}`; if (!re || re.test(s)) out(s) }); if (process.env.RAW) out(JSON.stringify(blocks.find(x => x.dt > 3600)).slice(0, 900))
}
