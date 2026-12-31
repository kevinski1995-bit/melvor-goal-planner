'use strict'
module.exports = ({ P, p, T, out, H }) => { out('tilth', P.tilth, 'brews', P.brews_, 'flush', [...P.flush || []].map(i => T.items[i].split(':')[1]).join(' ')); if (P.furrow) { P.furrow(p); out('after the plan', P.tilth) } }
