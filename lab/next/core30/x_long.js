'use strict'
/* the N= longest steps of plan p, in order: tablets, potion and gloves worn, XP of every skill they bring, items kept */
module.exports = ({ P, p, T, out, H }) => {
  const L = p.genes.map((x, k) => [k, p.snap[k + 1] ? p.snap[k + 1][0] - p.snap[k][0] : 0]).sort((a, b) => b[1] - a[1]).slice(0, +(process.env.N || 30)).map(z => z[0]).sort((a, b) => a - b), sh = i => String(T.items[i] || i).split(':').pop()
  for (const k of L) { const x = p.genes[k], [t, A] = p.snap[k], [e, B] = p.snap[k + 1], d = (e - t) / H; let n = x.k; if (x.k === 'do' && x.a !== 'AGI') { const a = P.tier(A, x.a), c = a.combos && a.combos[x.c || 0]; n = x.a.replace(/melvor.:/g, '') + (c ? ' ' + (c.name || '') : '') } else if (x.k === 'do') n = 'AGI'
    const X = []; for (let s = 0; s < T.skills.length; s++) if (B.xp[s] > A.xp[s] + 1) X.push(T.skills[s].split(':').pop() + ' +' + Math.round((B.xp[s] - A.xp[s]) / d / 1000) + 'k/h'); const I = []; for (let i = 0; i < T.items.length; i++) { const q = B.items[i] - A.items[i]; if (q > 0.5) I.push([q, sh(i)]) } I.sort((a, b) => b[0] - a[0])
    out(String(k).padStart(3), (t / H).toFixed(1).padStart(6), d.toFixed(2).padStart(6) + 'h', n.slice(0, 60), JSON.stringify(x.u).slice(0, 46), x.h ? 'h' : '', '|', X.join(' '), '| gp', Math.round((B.gp - A.gp) / 1000) + 'k', I.slice(0, 5).map(z => sh(z[1]) + ' ' + Math.round(z[0])).join(' ')) }
}
