'use strict'
module.exports = ({ P, p, T, out, H }) => { p = P.avow(p); const S = p.snap, SM = P.SUM; p.genes.forEach((x, k) => { if (P.rehearses(x)) out(k, ((S[k + 1][0] - S[k][0]) / H).toFixed(2), JSON.stringify(x.u), S[k][1].xp[SM].toFixed(0), '->', S[k + 1][1].xp[SM].toFixed(0)) }); out('top', P.gXp[SM], 'lengthy', P.lengthy(p), 'T', p.T) }
