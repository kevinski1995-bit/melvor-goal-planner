# p29i.py <js dir>: close mode: a purchase of slots that nobody has asked for yet when the next one comes stays where it is. When it was taken out twice, the later one was made at its place: 57 slots, 107M GP at 331 h instead of 726 h
import sys
d = sys.argv[1] + '/'; f = d + 'planner.js'; s = open(f).read()
a = "for (const [j, n, set, q] of z.list.slice().reverse().sort((a, b) => b[0] - a[0])) { const y = g[j - 1]; if (set === -2) {"
assert s.count(a) == 1
s = s.replace(a, "for (const [j, n, set, q] of z.list.slice().reverse().sort((a, b) => b[0] - a[0])) { const y = g[j - 1]; if (set === -2 && this.close) continue; if (set === -2) {")
open(f, 'w').write(s)
