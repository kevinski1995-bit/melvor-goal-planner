/* playx251.js: 145: playx231 with every call of sustain shown: what the fight lacks, the packs that come into question, what is done */
module.exports = ctx => {
  const { I, WT, H, out } = ctx, GS = I.GS(), S = GS.prototype, old = S.sustain; let n = 0
  if (old) S.sustain = function (pl, e) { const a = e.amt, k = e.k, x = pl.genes[k], r = old.call(this, pl, e); if (n++ < +(process.env.NS || 40)) { const [f, s, sec, X] = e.amid; out('M', 'SUS', k, x.a, x.u[0], x.u[1], 'fed', x.fed || 0, 'f', x.f ?? '-', 'hp', Math.round(e.hp || 0), 'pts', Math.round(e.pts || 0), 'sec', (sec / H).toFixed(2), 'left', (X / H).toFixed(2), 'coins', Math.round(s.items[WT.coins]), 'per h', Math.round(this.item(f, WT.coins) * H), 'need/h', Math.round(f.need * H), 'pp/h', Math.round(f.pp * H), '->', r, r ? '' : (e.amt / a).toFixed(3)) } return r }
  else out('M no sustain'); return require('./playx231.js')(ctx)
}
