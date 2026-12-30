'use strict'
module.exports = ({ P, p, out, H, nm, T }) => { const g = p.genes[313]; out(typeof g.a, String(g.a).slice(0, 60), Object.keys(P).filter(k => /act|acts|aix|byId/i.test(k)).join(' '), Object.keys(P.T).join(' ').slice(0, 600)); const x = p.genes[485]; out(typeof x.a, x.a, JSON.stringify({ ...x, u: x.u }).slice(0, 300)) }
