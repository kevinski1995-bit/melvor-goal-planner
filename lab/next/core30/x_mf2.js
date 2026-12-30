'use strict'
module.exports = ({ P, p, T, I, out, H }) => {
  const i = 752; let bob = [0, 0, 0], mf = [0, 0], idle = 0; p.genes.forEach((x, k) => { if (x.k !== 'do') return; const [t, s] = p.snap[k], [t2, s2] = p.snap[k + 1], d = s2.items[i] - s.items[i]; if (/BOB/.test(x.a)) { bob[0] += d; bob[1] += (t2 - t) / H; bob[2] += s2.gp - s.gp } else if (/MasterFarmer/.test(x.a)) { mf[0] += d; mf[1] += (t2 - t) / H } })
  const e = p.snap[p.genes.length][1]; let left = e.gp; out((p.T / H).toFixed(1), 'Bob', bob[0].toFixed(0), 'seeds', bob[1].toFixed(0), 'h', (bob[2] / 1e6).toFixed(0) + 'M GP', '| Master Farmer', mf[0].toFixed(0), 'seeds', mf[1].toFixed(1), 'h | at the end', e.items[i].toFixed(1), 'seeds, GP left', (left / 1e6).toFixed(2) + 'M')
}
