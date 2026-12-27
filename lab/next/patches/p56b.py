import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: print('count',c,'of',n,'|',a[:80]); sys.exit(1)
    s=s.replace(a,b)
r("""Q.slims = false; Q.estimate(); Q.due = Date.now() + 1500 * secs
    const w = Q.launch(secs, 400, seeds ? seeds(...l[0].slice(2)) : []); stat.new = w ? w.T : 0;""","""Q.slims = false; Q.estimate()
    /* only ways that get it from something else than the block that is cut: that one is known, and at first it always looks better than a fight nobody has trained for */
    const t0 = Date.now(), el = () => (Date.now() - t0) / 1000, [kind, what] = l[0].slice(2), val = z => kind === 'have' ? z.items[what] : kind === 'xp' ? z.xp[what] : z.mxp[what], main = q => { const m = new Map(); let b = null; q.genes.forEach((x, k) => { if (x.k !== 'do') return; const d = val(q.snap[k + 1][1]) - val(q.snap[k][1]); if (d > 0) { m.set(x.a, (m.get(x.a) || 0) + d); if (b === null || m.get(x.a) > m.get(b)) b = x.a } }); return b }
    const fit = [], lines = Q.offer(seeds ? seeds(...l[0].slice(2)) : []); for (const z of lines.open.splice(0)) { if (fit.length && el() > 0.4 * secs) break; if (Q.resume(z, Math.max(0.5, 0.3 * secs), 4 * left) && main(z.p) !== g.a) fit.push(z.p) } fit.sort((a, b) => a.T - b.T); stat.fit = fit.map(q => Math.round(q.T))
    let w = null; for (const q of fit.slice(0, 2)) { const v = Q.strive(q, Math.max(0.3, (secs - el()) * (w ? 1 : 0.35))); if (!w || v.T < w.T) w = v } if (w && el() < secs - 0.2) w = Q.strive(w, secs - el()); stat.new = w ? w.T : 0;""")
open(f,'w').write(s); print('ok')
