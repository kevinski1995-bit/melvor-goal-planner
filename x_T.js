'use strict'
/* how long the plan is as it plays with this core */
module.exports = ({ P, p, T, out, nm, H }) => out('T', (p.T / H).toFixed(2), 'h', p.genes.length, 'genes, slots', p.snap[p.snap.length - 1][1].bank)
