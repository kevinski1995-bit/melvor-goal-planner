'use strict'
/* the state of the plots at the blocks FROM..TO */
module.exports = ({ P, p, out, H, T, nm }) => { for (let k = +process.env.FROM; k <= +process.env.TO; k++) { const [t, s] = p.snap[k], m = s.fm; out(k, (t / H).toFixed(2), nm(p.genes[k]).slice(0, 60).padEnd(60), 'n', m.n.join(' '), 'f', m.f.map(x => (x / H).toFixed(0)).join(' '), 's', m.s.map(x => x < 0 ? '-' : (x / H).toFixed(0)).join(' '), 'Pig', s.items[767].toFixed(0), 'seed', s.items[P.farm.of.get(767).seed].toFixed(1), 'xp', (s.xp[7] / 1e6).toFixed(2)) } }
