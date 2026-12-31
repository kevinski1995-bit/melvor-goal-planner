#!/usr/bin/env python3
"""p86i.py <js folder>: Denkfehler 69. In a plan of a running game 28 of 5'219 Ancient Runes were missing for Impending Darkness. They come from Water Chests (100 Water Shards each), and the shards only from a dungeon that could not be won
when the prices were made: they had no price, a chest seemed to cost for ever, and the plan trained Runecrafting to 85 to make the runes (17 h and more). Now a purchase that is about to be put in asks for what has no price what it takes now"""
import sys
J=sys.argv[1]
def sub(f,pairs):
    p=J+'/'+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('planner.js',[
("  recipe(st, i, n = 1, free = null) {",
"""  /* the same for a purchase that is about to be put in: what it costs that has no price (found only where nobody could win when the prices were made) by what the character can do now */
  asprice(st, i, n = 1) { return this.recipe(st, i, n, (j, q) => { const w = Math.max(0, q - st.items[j]), u = this.unit(j); return !(w > 1e-9) ? 0 : u < 1e16 ? w * u : Math.min(w * u, this.now(st, j, w)) }) }
  recipe(st, i, n = 1, free = null) {"""),
("const c = bn.map(([p, x]) => [this.recipe(st, p, Math.ceil(amt / x)), p, Math.ceil(amt / x)]);","const c = bn.map(([p, x]) => [this.asprice(st, p, Math.ceil(amt / x)), p, Math.ceil(amt / x)]);"),
("if (this.shop.has(i)) c.push([this.recipe(st, i, amt), -1]);","if (this.shop.has(i)) c.push([this.asprice(st, i, amt), -1]);"),
("const c = [[this.recipe(st, i, amt), 0]];","const c = [[this.asprice(st, i, amt), 0]];"),
])
print('p86i ok')
