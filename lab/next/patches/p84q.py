# p84q: Denkfehler 51 (31.12.): one place in the bank is missing for some hours in the middle of a game, and ten slots were bought for 7M GP (all60 cut at 110: 71.4 instead of 63.7 h). `makeroom` lets go what is only used much later and is there again in seconds, but not what was in the bank when the game went on:
# 7 Coal Ore of 614, 100 Silver Ore. Old stock that is collected again within T.stock seconds may be sold for a place (kko, 24.12. 9:50 CET), so it counts here as well (small)
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
s = rd('planner.js')
x = "if (!(need > 1e-9) || this.place[i] >= 0 || last[i] > N || last[i] < k || old[i] > 1e-9 || (this.redone?.get(i) || 0) > 1 || this.stays(i, h)) continue;"
assert s.count(x) == 1
s = s.replace(x, "if (!(need > 1e-9) || this.place[i] >= 0 || last[i] > N || last[i] < k || old[i] > 1e-9 && !this.small(i, Math.max(h, old[i])) || (this.redone?.get(i) || 0) > 1 || this.stays(i, h)) continue;")
wr('planner.js', s)
