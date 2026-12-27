#!/usr/bin/env python3
"""p56s: js55r -> js55s. rounds: packs a block asks for again after they were taken out stay (the repair went round in circles); makeup: what is no longer bought needs no money"""
import sys, shutil, os
S, D = '/tmp/m17/js55r', '/tmp/m17/js55sa'
if os.path.exists(D): shutil.rmtree(D)
shutil.copytree(S, D)
def r(f, a, b, n=1):
    p = D + '/' + f; t = open(p).read(); c = t.count(a)
    if c != n: sys.exit('%s: %d times %r' % (f, c, a[:90]))
    open(p, 'w').write(t.replace(a, b))
r('planner.js', "if (row.length > most) { for (const m of row.slice(most).reverse()) g.splice(m, 1); return true }      // (packs for later blocks: these ask for them themselves)",
  "if (row.length > most) { const id = [y.a, y.c || 0, u[0], u[1], Math.round(u[2])].join('|'); if (!this.packed_?.has(id)) { this.packed_?.add(id); for (const m of row.slice(most).reverse()) g.splice(m, 1); return true } }      // (packs for later blocks: these ask for them themselves. When this one asks for them again it needs them: its time was estimated too short)")
r('planner.js', "this.adv_ = adv; this.asks_ = asks;", "this.adv_ = adv; this.packed_ = packed; this.asks_ = asks;")
r('planner.js', "const adv = this.adv_; this.adv_ = new Map();", "const adv = this.adv_; this.adv_ = new Map(); const packed = this.packed_; this.packed_ = new Set();")
print('js55s ok')
