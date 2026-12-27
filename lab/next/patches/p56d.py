import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: print('count',c,'of',n,'|',a[:80]); sys.exit(1)
    s=s.replace(a,b)
r("""{ stat.why = 'short'; return p }
    const g = p.genes[k], B""","""{ stat.why = 'short'; return p }
    { const [, , , i] = l[0], m = new Map(); let b = null; for (let j = k; j < N; j++) { const x = p.genes[j]; if (x.k !== 'do') continue; const t0 = Math.max(t, S[j][0]), d = (S[j + 1][1].items[i] - S[j][1].items[i]) * (S[j + 1][0] - t0) / Math.max(1e-9, S[j + 1][0] - S[j][0]); if (d > 0) { m.set(x.a, (m.get(x.a) || 0) + d); if (b === null || m.get(x.a) > m.get(b)) b = x.a } } if (b !== p.genes[k].a) { stat.why = 'own'; return p } }      // it comes from something of its own already
    const g = p.genes[k], B""")
open(f,'w').write(s); print('ok')
