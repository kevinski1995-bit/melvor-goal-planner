#!/usr/bin/env python3
"""p56x: js55w -> js55x. grind of a long plan: first the steps for Summoning alone, what is left over then, and every long step against its rivals"""
import sys, shutil, os
S, D = '/tmp/m17/js55w', '/tmp/m17/js55x'
if os.path.exists(D): shutil.rmtree(D)
shutil.copytree(S, D)
def r(f, a, b, n=1):
    p = D + '/' + f; t = open(p).read(); c = t.count(a)
    if c != n: sys.exit('%s: %d times %r' % (f, c, a[:90]))
    open(p, 'w').write(t.replace(a, b))
r('search.js', "first: [...this.beyond ? ['forgo', 'cutback', 'excess', 'forgo'] : [],", "first: [...this.lengthy(best) ? ['tabs', 'excess'] : [], ...this.beyond ? ['forgo', 'cutback', 'excess', 'forgo'] : [],")
r('search.js', "long = p.T > 360000 && p.genes.length > 150", "long = this.lengthy(p)")
r('search.js', "  serves(p) {", "  lengthy(p) { return p.T > 360000 && p.genes.length > 150 }\n  serves(p) {")
print('js55x ok')
