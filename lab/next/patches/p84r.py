# p84r: Denkfehler 52 (31.12.): a few thousand GP are missing late in a plan, and the quickest way to them was a fight of five seconds with the Black Dragon. For these five seconds five pieces of equipment and two kinds of arrows kept their place in the bank
# for 20 h, and ten slots were bought for 7M GP. Changing the whole gear takes time of its own: a fight that is only there for money counts five minutes more (kit, seconds for the steps that a source asks for)
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
s = rd('planner.js')
x = "S = own && st.free || st.items; let n = 0; for (const [i] of a.inp || []) if (i !== this.T.coins && !(S[i] > 1e-9)) n++"
assert s.count(x) == 1
s = s.replace(x, "S = own && st.free || st.items; let n = own && a.kind === 'combat' ? 10 : 0; for (const [i] of a.inp || []) if (i !== this.T.coins && !(S[i] > 1e-9)) n++      // (a fight for money: the whole gear is changed for it, and until then it keeps its places in the bank)")
wr('planner.js', s)
