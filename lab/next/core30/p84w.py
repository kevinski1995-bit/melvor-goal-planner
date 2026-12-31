# p84w (31.12.): two faults of the bank count that made the plan longer when it was played once more before it is shown ('all skills 99', 540 steps in: 677 h by the search, 689 h shown). (1) with plots herbs are never sold to be harvested again (p84k), but the list of candidates of `shed` still held them: its gene 'anew' did nothing when the plan was played, and yet the count took it for a place that is free. (2) 23 Sourweed Herbs kept a place for 270 h because of 0.00005 of them that a brewing step much later was short of by rounding: what later steps use has to be a thousandth of a piece at least
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
def r(x, y, n=1):
    global s
    assert s.count(x) == n, (s.count(x), x[:90]); s = s.replace(x, y)
s = rd('search.js')
r("const i = A[z]; if (!(F[z] >= 0) || this.place[i] >= 0 && !this.stack[i] || this.prize[i] || !(again[i] > 0) || firm.has(i) || old[i] > 1e-9", "const i = A[z]; if (!(F[z] >= 0) || this.place[i] >= 0 && !this.stack[i] || this.prize[i] || !(again[i] > 0) || firm.has(i) || this.farm !== null && this.leaf[i] || old[i] > 1e-9")
wr('search.js', s); s = rd('planner.js')
r("(last[i] < k || h <= low[z] + 1e-9)", "(last[i] < k || h <= low[z] + 1e-3)", 2)
wr('planner.js', s)
