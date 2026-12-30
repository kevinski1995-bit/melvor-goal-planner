'use strict'
/* marks of the familiars at some steps, what they need and what they do; AT */
module.exports = ({ P, p, T, out, nm, H }) => { const F = T.famil || T.fams || []; out('keys T:', Object.keys(T).filter(k => /fam|mark|syn/i.test(k)).join(' '), 'cfam', JSON.stringify(T.cfam[0]).slice(0, 400)); const at = process.env.AT.split(',').map(Number); out('levels of Summoning', at.map(k => k + ':' + P.level(p.snap[k][1].xp[P.SUM])).join(' ')); const M = p.snap[at[0]][1].marks; out('marks n', M.length, 'markm', JSON.stringify(T.marks && T.marks[0]).slice(0, 300))
  for (let f = 0; f < M.length; f++) out(f, T.marks ? JSON.stringify(T.marks[f]).slice(0, 160) : '', at.map(k => +p.snap[k][1].marks[f].toFixed(2)).join(' ')) }
