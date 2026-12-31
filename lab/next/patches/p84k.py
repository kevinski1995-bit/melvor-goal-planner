# p84k: Denkfehler 46 (31.12.): the gene 'anew' sells a small stock that a later step gets again quickly, to free a slot of the bank. For herbs from the plots that is wrong: in the plan they come when a step asks for them, in the game they lie in the bank as soon as they are ripe, so planned anew in the middle of the plan 95'000 Pigtayle Herbs were gone at that step ('all skills 90', cut at 321 of 351 h: 119 instead of 30 h left). With plots herbs are never sold that way, and stored plans lose such genes
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
def r(x, y, n=1):
    global s
    assert s.count(x) == n, (s.count(x), x[:90]); s = s.replace(x, y)
s = rd('planner.js')
r("if (g.k === 'anew') { if (st.items[g.i] > 0) {", "if (g.k === 'anew') { if (st.items[g.i] > 0 && !(this.farm !== null && this.leaf[g.i])) {")
r("  plan(genes = []) { return { genes: genes.slice(),", "  plan(genes = []) { return { genes: this.farm !== null ? genes.filter(x => x.k !== 'anew' || !this.leaf[x.i]) : genes.slice(),")
wr('planner.js', s); s = rd('search.js')
r("!this.prize[i] && again[i] > 0 && !firm.has(i) && !(old[i] > 1e-9", "!this.prize[i] && again[i] > 0 && !firm.has(i) && !(this.farm !== null && this.leaf[i]) && !(old[i] > 1e-9")
wr('search.js', s)
