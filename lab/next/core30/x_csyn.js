'use strict'
module.exports = ({ P, p, T, out }) => { const F = T.cfam.map(f => f.id); out(F.length, F.map((f, n) => f + ' L' + T.cfam[n].level + ' max' + T.cfam[n].max).join(', ')); out('pairs', T.csyn.length, 'of', F.length * (F.length - 1) / 2); out(T.csyn.map(y => F[y.a] + '+' + F[y.b] + ' ' + JSON.stringify(y.reqs)).join('; ')) }
