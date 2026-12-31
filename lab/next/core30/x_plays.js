'use strict'
/* does a stored plan still play, and how long after a quick repair? */
module.exports = ({ P, p, T, out, H }) => { out((p.T / H).toFixed(2), 'h', p.genes.length, 'genes') }
