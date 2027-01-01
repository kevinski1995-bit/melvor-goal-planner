#!/usr/bin/env python3
"""p89e.py <js folder>: Denkfehler 126: in the worker the tables come from the running game, and actions that are variants of one (Item Alchemy of 237 items, Coal Ore beside other ores, ..) have one and the same list of requirements. The rule
"no Item Alchemy with seeds" (27.12.) added "never" to the list of the four variants with seeds: with that all 235 of Item Alchemy II and III and most of I could never be cast again. The tools read their tables from a file, where every
action has a list of its own, so their plans still used them. Now every action gets its own list, once, before anything is added to one"""
import sys
p=sys.argv[1]+'/core.js'; s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
sub("for (let i = 0; i < nI; i++) if (this.grain[i]) T.sell[i] = 0; for (const a of T.acts) if (/:ItemAlchemy/.test(a.key)","for (let i = 0; i < nI; i++) if (this.grain[i]) T.sell[i] = 0; if (!T.lists_) { T.lists_ = true; for (const a of T.acts) if (a.reqs) a.reqs = a.reqs.slice() } for (const a of T.acts) if (/:ItemAlchemy/.test(a.key)")
sub("a.reqs.push([9, 0, 1])      // (coins for a seed are a sale as well)","a.reqs.push([9, 0, 1])      // (coins for a seed are a sale as well. In the worker variants of one action come with one list of requirements for all of them: each gets its own first, here and for `shun`)")
open(p,'w').write(s); print('p89e ok')
