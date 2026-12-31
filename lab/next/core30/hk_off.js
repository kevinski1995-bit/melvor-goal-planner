'use strict'
/* HOOK: some moves do nothing. OFF=bide,curb (names of methods that take a plan first and give one back) */
module.exports = I => { const Pr = I.GS().prototype; for (const m of (process.env.OFF || '').split('+').filter(x => x && x !== 'none')) { if (typeof Pr[m] !== 'function') throw new Error('no method ' + m); Pr[m] = function (p) { return p } } }
