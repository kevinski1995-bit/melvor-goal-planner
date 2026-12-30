'use strict'
/* HOOK: avow without some kinds of ends. MODE=none (never), noxp (steps that would get experience stay blind), nohave (steps that would get an item stay blind) */
module.exports = I => { const Pr = I.GS().prototype, av = Pr.avow, M = process.env.MODE || 'none'
  Pr.avow = function (p, ...a) { if (M === 'none') return p; const q = av.call(this, p, ...a); if (q === p || q.genes.length !== p.genes.length) return q; const bad = u => M === 'noxp' ? u[0] === 'xp' : u[0] === 'have'; let any = false; const g = q.genes.map((y, k) => { if (y !== p.genes[k] && y.k === 'do' && bad(y.u)) { any = true; return p.genes[k] } return y }); if (!any) return q; const z = this.clone(q); z.genes = g; try { this.simulate(z, 0) } catch (e) { return p } return z } }
