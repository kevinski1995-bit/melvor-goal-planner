# early purchases of slots (q: for what lies around) are not taken for slots that stay empty: fuse and loose left at most one of them in a plan
import sys
d = sys.argv[1]; p = d + '/planner.js'; s = open(p).read()
def r(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
r("if (l.length < 2) return pl; const [i, j] = l.slice(-2), a =", "if (l.length < 2) return pl; const [i, j] = l.slice(-2); if (g[j].q && !this.guests) return pl; const a =")
r("if (g[j].k === 'slots' && ++n > 1) break; if (n < 2) return 0; const R = this.room(pl); let top =", "if (g[j].k === 'slots' && (++n > 1 || g[j].q && !this.guests)) break; if (n < 2) return 0; const R = this.room(pl); let top =")
r("  /* seconds of work in those slots of the last purchase that stay empty, see fuse */", "  /* seconds of work in those slots of the last purchase that stay empty, see fuse. A purchase for what lies around (q, see roomy) is no such thing: room does not count what it is for */")
open(p, 'w').write(s)
