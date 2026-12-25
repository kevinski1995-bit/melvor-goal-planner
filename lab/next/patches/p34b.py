# p34b.py <js folder>: a plain piece of equipment (no bonus) that is worn for the last time and can be collected again quickly (rule of kko, 23.12. 23:58 and 24.12. 9:50 CET) needs no place of its own any more
import sys
f = sys.argv[1] + '/planner.js'; s = open(f).read()
a = "|| last[i] >= 0 && gear || left && (gear || this.prize[i])) last[i] = gear ? this.outdone(pl, i, last[i]) : N + 1; return left || last[i] >= 0"
assert s.count(a) == 1
s = s.replace(a, "|| last[i] >= 0 && gear && !this.plainly(i) || left && (gear || this.prize[i])) last[i] = gear ? this.outdone(pl, i, last[i]) : N + 1; return left || last[i] >= 0")
b = "  outdone(pl, i, k) {\n"
assert s.count(b) == 1
s = s.replace("  /* the last block for which a piece that is worn for the last time in block k is kept", "  /* a piece of equipment without a bonus that can be made or found again quickly: after its last use in the plan it may go when a place is needed */\n  plainly(i) { return this.loot < Infinity && !this.prize[i] && !this.stays(i, 1) && !this.firms().has(i) }\n  /* the last block for which a piece that is worn for the last time in block k is kept", 1)
open(f, 'w').write(s)
