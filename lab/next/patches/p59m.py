#!/usr/bin/env python3
"""p59m.py <js folder>: how much of a thing a block still has to bring (rounds, parcel): what the player had before and what the block may not count (h, held) is left out, as it is when the block is played. Before, 971 Maple Logs from the Lumberjack with 1'044 of the player's own in the bank
counted as done: all packs of Thieving Gloves for it were taken out as packs for later blocks, the block asked for them again, 300 times, and the stored plan for all 80 did not fit the running game at all. And a row of packs is only cut down three times for the same block"""
import sys
p=sys.argv[1]+'/planner.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:140]); s=s.replace(a,b)
r("u[0] === 'have' ? (u[2] - st.items[u[1]]) / Math.max(1e-9, this.item(r, u[1])) : Infinity","u[0] === 'have' ? (u[2] - this.counted(st, y)) / Math.max(1e-9, this.item(r, u[1])) : Infinity",2)
r("if (row.length > most) { for (const m of row.slice(most).reverse()) g.splice(m, 1); return true }","const cut = (pl.culled ||= new Map()).get(y) || 0; if (row.length > most && cut < 3) { pl.culled.set(y, cut + 1); for (const m of row.slice(most).reverse()) g.splice(m, 1); return true }")
r("  seen(st, g = null) {","""  /* how much block g, which collects an item, has of it already: what is held back for the player does not count */
  counted(st, g) { const i = g.u[1]; return this.apart(g) ? this.seen(st, g).items[i] : st.items[i] }
  seen(st, g = null) {""")
open(p,'w').write(s); print('p59m ok')
