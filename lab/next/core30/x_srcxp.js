'use strict'
module.exports = ({ P, p, T, out, H }) => { const sh = i => T.items[i].replace(/^.*:/, ''), s = T.skills.findIndex(z => z.endsWith(':' + (process.env.SK || 'Smithing')))
  const show = n => out(n, (P.src_.xp.get(s) || []).map(z => z[0].key.replace(/^.*:/, '') + '+' + (z[3] || 0) + ' ' + (+z[1]).toExponential(1) + ' L' + z[0].level).join(', ').slice(0, 1500)); show('before'); P.look(p); show('after look') }
