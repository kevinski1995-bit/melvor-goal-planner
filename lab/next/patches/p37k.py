# p37k: strive: the three passes over the long fights (another monster, prayers, attack style) take turns at every new best plan, points and potions are shared anew each time;
# a tenth of the time, up to a third while they gain more per second than everything else
import sys
D=sys.argv[1]; f=f'/tmp/m17/{D}/search.js' if '/' not in D else D+'/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("(S.count.zeal || [0, 0])[1] < 0.1 * S.all) {      // the long fights of a new best plan\n","fights() < S.all) {      // the long fights of a new best plan\n")
rep("let p = (S.vie = !S.vie) ? this.rival(best, Math.min(1, left)) : this.zeal(best, Math.min(1, left)); p = this.ration(p, Math.min(1, left));","S.vie = ((S.vie || 0) + 1) % 3; let p = this[['zeal', 'rival', 'restyle'][S.vie]](best, Math.min(S.vie === 2 ? 1.5 : 1, left)); p = this.ration(p, Math.min(1, left));")
rep("    S.all = (S.all || 0) + secs; for (let left = secs; left > 0.05; left = (end - now()) / 1000) {\n","    const fights = () => { const c = S.count.zeal; if (!c) return 0; let g = 0, t = 0; for (const m in S.count) if (m !== 'zeal') { t += S.count[m][1]; g += S.count[m][2] } return c[1] / (c[2] / Math.max(0.1, c[1]) > g / Math.max(0.1, t) ? 0.33 : 0.1) }\n    S.all = (S.all || 0) + secs; for (let left = secs; left > 0.05; left = (end - now()) / 1000) {\n")
open(f,'w').write(s)
