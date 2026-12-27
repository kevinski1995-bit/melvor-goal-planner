import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
i=s.index("    /* only ways that get it from something else than the block that is cut"); j=s.index("if (!w || !(w.T < left - 60)) { stat.why = w ? 'longer' : 'none'; return p }",i)
s=s[:i]+"""    /* only ways that get it from something else than the block that is cut: that one is known, and at first it always looks better than a fight nobody has trained for */
    const [kind, what] = l[0].slice(2), src = Q.src; Q.src = function (st, t, w) { const r = src.call(this, st, t, w); if (t !== 'item' || w !== what) return r; const o = r.filter(z => z[0].key !== g.a); o.of = r.of; return o }
    Q.due = Date.now() + 2000 * secs; const w = Q.launch(secs, 400, seeds ? seeds(...l[0].slice(2)) : []); stat.new = w ? w.T : 0; """+s[j:]
a="Object.assign(stat, { at: t, left, what: l[0].slice(2) }); if (k < 0 || "
assert s.count(a)==1
s=s.replace(a,"Object.assign(stat, { at: t, left, what: l[0].slice(2) }); if (l[0][2] !== 'have' || k < 0 || ")
open(f,'w').write(s); print('ok')
