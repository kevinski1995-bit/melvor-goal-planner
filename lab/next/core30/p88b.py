#!/usr/bin/env python3
"""p88b (Denkfehler 97): a dungeon that is lost by a hair because a plan was changed further up (Hitpoints 96 instead of 97) had an obstacle of the course replaced that takes something away: its bonus was missing in all fights after that (48 h of Stronghold of Dragons took 68 h). The missing level comes first now where it takes at most two hours."""
import sys
J = sys.argv[1]; p = J + '/planner.js'; s = open(p).read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:100]); s = s.replace(a, b)
sub("h = dear ? this.burden(s2 || st, a, x.c || 0) : -1; if (h >= 0) return ins([{ k: 'buy', g: h }]);",
    "h = dear ? this.burden(s2 || st, a, x.c || 0) : -1; if (h >= 0) { const w = z.sec > 1 ? null : this.nearly(s2 || st, a, x.c || 0); return ins(w && w.length && w.t < 7200 ? w : [{ k: 'buy', g: h }]) }      // (another obstacle costs its bonus for the rest of the plan: a level that is soon there is better)\n       ")
sub("const z = this.trainer(st, s, this.X(k) + 1e-3); if (!z) return null; o.push(...z) } return o }", "const z = this.trainer(st, s, this.X(k) + 1e-3); if (!z) return null; o.push(...z); o.t = (o.t || 0) + this.train_t(st, s, this.X(k)) } return o }")
sub("const b = this.pick(c); return b[0] < 1e15 ? this.trainer(st, b[1], b[2]) : null\n", "const b = this.pick(c), o = b[0] < 1e15 ? this.trainer(st, b[1], b[2]) : null; if (o) o.t = b[0]; return o\n")
open(p, 'w').write(s); print('p88b ok')
