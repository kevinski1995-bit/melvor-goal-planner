#!/usr/bin/env python3
"""p89b.py <js folder>: Denkfehler 123: what a source brings along takes places in the bank, and choosing one counts them (clutter). For Slayer tasks nothing was counted at all (only the signet ring), and a pack from the shop whose Slayer Coins are missing was as cheap as those coins: 22 Lobsters for an obstacle came from a pack, for it 194 coins from a task, and its loot, seven new kinds in a full bank, cost 15 slots and 17 h. Now tasks bring what the monsters bring that can be assigned, and the price of a purchase counts the places for what is missing for it, too."""
import sys
p=sys.argv[1]+'/planner.js'; s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
sub("l = []; if (a.kind === 'combat') { if (a.mon !== undefined)","l = []; if (a.kind === 'combat' && a.tasks !== undefined) { const A = this.tierAct[a.tasks][a.style], o = this.assign(this.start_, a.tasks)[2], m = new Map(); for (const n of o) for (const [i, q] of this.drops(this.T.mon[A[n].mon])) m.set(i, (m.get(i) || 0) + q / o.length); for (const [i, q] of m) l.push([i, q / 30]) } else if (a.kind === 'combat') { if (a.mon !== undefined)")
sub("return !(w > 1e-9) ? 0 : u < 1e16 ? w * u : Math.min(w * u, this.now(st, j, w)) }) }","return !(w > 1e-9) ? 0 : (u < 1e16 ? w * u : Math.min(w * u, this.now(st, j, w))) + this.lodging(st, j, w) }) }\n  /* seconds of work for the places in the bank that the cheapest source of w pieces of item i takes (see clutter) */\n  lodging(st, i, w) { let b = Infinity, v = 0; if (this.loot !== Infinity) for (const z of this.src(st, 'item', i)) { const t = z[1] * w, u = t + this.ulock(st, z[2]); if (!(u < b)) continue; const c = this.clutter(st, z, t); if (u + c < b) { b = u + c; v = c } } return v }")
open(p,'w').write(s); print('p89b ok')
