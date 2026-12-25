  /* What one part of a list for several goals opens for the others: a level that is reached there allows a cape, a tool or an upgrade that makes later steps faster, and no list made for one goal knows of it. Each is bought where its
     levels are reached, if it saves clearly more than it costs. The list is played on credit for that */
  fitout(genes, most = 6, few = 14, stat = null) {
    const p = this.loan(genes), B = p && p.from; if (!B) return genes; const T = this.T, g = B.genes, put = [], was = this.priced(); let tries = 0; this.look(B)
    for (const e of this.tardy(B, few)) {
      if (e.j >= 0) continue; const { o, i } = e.z, reqs = o !== undefined ? [...T.boosts[o].anc, o].flatMap(b => T.boosts[b].reqs) : []; if (i !== undefined) { const w = this.shop.get(i); if (!w) continue; reqs.push(...w.reqs || []) }
      const met = st => reqs.every(q => q[0] === 4 || this.has(st, q)) && (i === undefined || this.allows(st, i)), at = e.at.filter(([k]) => met(B.snap[k][1])); if (!at.length || met(this.start_)) continue
      const k = at[0][0], save = at.reduce((t, y) => t + y[1], 0), s = B.snap[k][1]; if (save < 600) break; if (++tries > 8) break; this.quote(s); const c = o !== undefined ? this.price(o, s) : this.now(s, i, 1); stat && stat.push([o !== undefined ? T.boosts[o].key : T.items[i], k, save, c]); if (save > 1.5 * c + 300) put.push({ k, y: o !== undefined ? { k: 'buy', g: o } : { k: 'item', i }, v: save - c })
    } this.priced(was); put.sort((a, b) => b.v - a.v); put.length = Math.min(put.length, most); if (!put.length) return genes; const at = new Map(); for (const z of put) { if (!at.has(z.k)) at.set(z.k, []); at.get(z.k).push(z.y) } return g.flatMap((x, k) => [...(at.get(k) || []), ...x.k === 'loan' ? [] : [x]])
  }
  /* may the thing i be worn with the levels of st */
  allows(st, i) { let w = (this.wearq_ ||= new Map()).get(i); if (!w) { w = []; for (const a of this.T.acts) { const q = (a.gear || []).find(z => z[0] === i); if (q) { w = q[3].filter(y => y[0] !== 2); break } } this.wearq_.set(i, w) } return w.every(q => this.has(st, q)) }
