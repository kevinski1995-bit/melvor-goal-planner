import sys
d=sys.argv[1]; f=d+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# (157) tryout: a single step that did not work was asked again and again, together with the steps that gather for it, until the time of the move was over (or the stack was full)
r("if (ok && r.T < p.T - 1) { p = r; stat.ok++; return } const l = [...m.keys()]; if (l.length < 2) return; const n = l.length >> 1; work(new Set(l.slice(0, n))); work(new Set(l.slice(n)))",
  "if (ok && r.T < p.T - 1) { p = r; stat.ok++; return } const l = [...m.keys()].filter(x => !may || may.has(x)); if (l.length < 2) return; const n = l.length >> 1; work(new Set(l.slice(0, n))); work(new Set(l.slice(n)))      // (only steps that were asked for: the ones that gather for them come along by themselves, and a single step would be tried without end)")
open(f,'w').write(s); print('ok')
