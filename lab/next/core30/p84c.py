# p84c: the browser tidies up earlier. V8 lets the heap of a worker grow to about four times what is alive; a block of memory that lasts until the next one comes makes it collect twice a second (all99 after 40 s: 0.51 instead of 0.87 GB, 637 plays instead of 589; thrown away at once it has no effect, 140 MB every half second is slower). Not in Node: there the collections it causes are full ones and cost a third of the time
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
p = rd('planner.js')
def r(x, y, n=1):
    global p
    assert p.count(x) == n, (p.count(x), x[:90]); p = p.replace(x, y)
r("class Rng {", """/* a worker in the browser lets its memory grow to about four times what is alive before it tidies up (0.9 GB for the longest plans). A block that lasts until the next one comes makes it do so twice a second, at no cost: 0.5 GB */
const INTAB = typeof WorkerGlobalScope !== 'undefined', airs = { at: 0, block: null }
const airing = () => { const t = Date.now(); if (t - airs.at < 500 && t >= airs.at) return; airs.at = t; try { airs.block = new ArrayBuffer(7e7) } catch { airs.block = null } }
class Rng {""")
r("""  simulate(pl, from = 0, limit = Infinity) {
""", """  simulate(pl, from = 0, limit = Infinity) {
    if (INTAB) airing()
""")
wr('planner.js', p)
