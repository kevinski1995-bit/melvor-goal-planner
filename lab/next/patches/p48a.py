# p48a: arrange keeps the states of the best order only (22 goals "Level 99" took more than 2.4 GB: every order that was played kept its 3'000 states)
import sys
f=sys.argv[1]+'/search.js'; s=open(f,encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("open: !this.done(Q.snap[Q.genes.length][1]) } : null; seen.set(key, r); return r }", "open: !this.done(Q.snap[Q.genes.length][1]) } : null; seen.set(key, r && { o, B: null, T: r.T, open: r.open }); return r }      // (only the best order needs its states later on: a few megabytes for every hundred blocks)")
r("const r = play(q, best, i); if (r && r.T < best.T - 1) { best = r; more = true; break } }", "const r = play(q, best, i); if (r && r.B && r.T < best.T - 1) { best = r; more = true; break } }")
r("const full = [best]; for (let more = true; more && best.o.length > 1;)", "const full = [best.o]; for (let more = true; more && best.o.length > 1;)")
r("if (r && !r.open && r.T < best.T) { best = r; full.unshift(r); more = true; break } } }", "if (r && r.B && !r.open && r.T < best.T) { best = r; full.unshift(r.o); more = true; break } } }")
r("const rest = [...seen.values()].filter(r => r && !full.includes(r) && r.o.length === parts.length && r.T < 1.1 * best.T).sort((a, b) => a.T - b.T);", "const known = new Set(full.map(o => o.join())), rest = [...seen.values()].filter(r => r && !known.has(r.o.join()) && r.o.length === parts.length && r.T < 1.1 * best.T).sort((a, b) => a.T - b.T);")
r("return [...full, ...rest].map(r => r.o)", "return [...full, ...rest.map(r => r.o)]")
r("secs: (Date.now() - t0) / 1000, first: o };", "secs: (Date.now() - t0) / 1000, first: o, T: best.T };")
open(f,'w',encoding='utf8').write(s)
