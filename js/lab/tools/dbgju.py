import sys
f=sys.argv[1]+'/planner.js'; s=open(f).read()
a="    } if (l.of) o.of = l.of; return o\n  }\n"
i=s.index(a, s.index("  justly(pl, st, l, y, per, u) {"))
tail="\n    if (l.of) o.of = l.of; return o\n  }\n"
s=s[:i]+"      if (process.env.JU && u[0] === process.env.JU) this.inj_.push([c / 3600, t / 3600, z[0].key + ' ' + (z[3] || 0), z[1] * y / 3600, r.neg.map(n => this.T.items[r.it[n]].split(':').pop() + ' x' + (-r.iq[n] * t).toFixed(0) + ' ' + ((this.lat_?.get(r.it[n]) || 0)).toFixed(3) + 's').join(', ')])\n    }\n    if (process.env.JU && u[0] === process.env.JU) { console.log('   ways', u.join(' '), 'y', y.toPrecision(4), 'gp', g.toExponential(2), 'at', (pl.snap[pl.snap.length - 1][0] / 3600).toFixed(1)); for (const z of this.inj_.sort((a, b) => a[0] - b[0]).slice(0, 7)) console.log('      ', z[2].slice(0, 40).padEnd(40), z[0].toFixed(2).padStart(8), 'alone', z[1].toFixed(2), 'old', z[3].toFixed(2), z[4].slice(0, 120)) }"+tail+s[i+len(a):]
s=s.replace("const g = this.gpnow(pl); let best = Infinity, held;","const g = this.gpnow(pl); this.inj_ = []; let best = Infinity, held;")
open(f,'w').write(s)
