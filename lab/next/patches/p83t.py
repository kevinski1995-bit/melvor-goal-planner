"""p83t (on js83x): fights blow by blow. The gear for such a fight was chosen by up to forty of them at full length (120'000 turns of the player each, 7 ms): one look at the event Impending Darkness took 1'000 of them, 7 s, and again whenever one more
piece was owned. Which gear is the best shows with an eighth of the turns, since the random numbers are always the same; the choice is then played at full length as before"""
import sys
D=sys.argv[1].rstrip('/')+'/'; p=D+'core.js'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("this.daze_ = this.extraW = this.rough = this.eqAt","this.daze_ = this.extraW = this.rough = this.trial = this.eqAt")
rep("this.rough ? 3e4 : 1.2e5)","this.trial ? 1.5e4 : this.rough ? 3e4 : 1.2e5)")
rep("const judge = b => ([stats, worn, wm], lv, K) => { const l = [wm, om.m, v.m], f = b.dung !== undefined ? this.delve(b, lv, stats, sp, l, v, arms(worn)) : this.duel(b, lv, stats, sp, l, v, arms(worn), others); if (!f) return -1e9;",
    "const judge = b => ([stats, worn, wm], lv, K) => { const l = [wm, om.m, v.m]; let f; this.trial = true; try { f = b.dung !== undefined ? this.delve(b, lv, stats, sp, l, v, arms(worn)) : this.duel(b, lv, stats, sp, l, v, arms(worn), others) } finally { this.trial = false } if (!f) return -1e9;")
open(p,'w').write(s); print('ok core')
