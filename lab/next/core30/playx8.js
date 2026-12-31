/* the seeds that a crop needs (net) after so many harvests, from the state of a plan; HERB= */
module.exports = ({ d, I, WT, WC, H, goalOf, out, T }) => {
  const G = goalOf(d.goals); WT.farm = d.state.farm; const P = new (I.GS())(WT, G, 1, I.root(new (I.Core())(WT, G), d.state)); P.estimate()
  for (const h of (process.env.HERB || 'melvorD:Lemontyle_Herb').split(',')) { const i = T.items.indexOf(h), z = P.farm.of.get(i); P.tended(z, 400); let m = 0, at = 0; const B = Array.from(z.B); B.forEach((b, n) => { if (n <= 400 && b > m) { m = b; at = n } }); out(h, 'seeds', P.start_ ? P.start_.items[z.seed] : '', 'per', z.per, 'most seeds ever needed', m.toFixed(2), 'after crops', at, '| B', B.slice(0, 40).map(x => x.toFixed(1)).join(' '), '| herbs', [1, 2, 3, 4, 5, 10, 20, 40, 100, 200].map(n => n + ':' + Math.round(z.Y[n])).join(' ')) }
}
