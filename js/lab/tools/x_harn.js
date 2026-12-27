'use strict'
/* tablets for all steps of the plan (harness), SECS, then the search goes on (strive), STRIVE pieces of 5 s */
module.exports = ({ P, p, T, out, nm, H }) => { const t0 = Date.now(), el = () => ((Date.now() - t0) / 1000).toFixed(1) + ' s'; P.offer(); let q = P.harness(p, Date.now() + 1000 * +(process.env.SECS || 15)); out('harness', (p.T / H).toFixed(2), '->', (q.T / H).toFixed(2), 'h', el()); for (let n = 0; n < +(process.env.STRIVE || 0); n++) { q = P.strive(q, 5); out('strive', (q.T / H).toFixed(2), el()) } }
