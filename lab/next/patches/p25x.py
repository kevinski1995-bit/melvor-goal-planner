# p25x.py <js dir with p25w>: gloves with charges: the plain part of the block first (its money pays for them, too), then the gloves; vend as a kind of work of grind, which remembers what did not do
import sys
D=sys.argv[1]
s=open(D+'/search.js').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
sub("h.splice(j, 1, ...(share > 0.98 ? [...packs, on] : [...packs, this.bit(on, 0.995 * d * share / w), x.u[0] === 'sec' ? this.bit(x, d * (1 - share)) : x]));",
    "h.splice(j, 1, ...(share > 0.98 ? [...packs, on] : [this.bit(x, d * (1 - share)), ...packs, x.u[0] === 'sec' ? this.bit(on, d * share / w) : on]));")
sub("vend(p, secs = 3, stat = this.vended = { tried: 0, ok: 0 }) {\n    const end = Date.now() + 1000 * secs, vain = new Set(); let L = this.vends(p)",
    "vend(p, secs = 3, stat = this.vended = { tried: 0, ok: 0 }, vain = new Set()) {\n    const end = Date.now() + 1000 * secs; let L = this.vends(p)")
sub("excess: [6, (p, s) => this.excess(p, s)], outset:", "excess: [6, (p, s) => this.excess(p, s)], vend: [8, (p, s) => { const v = S.duds ||= new Set(); if (v.size > 5000) v.clear(); return this.vend(p, s, undefined, v) }], outset:")
sub("'outset', 'excess', 'shed', 'forgo', 'banks',", "'outset', 'excess', 'shed', 'vend', 'forgo', 'banks',")
open(D+'/search.js','w').write(s)
