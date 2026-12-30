# p69c.py <js folder>: Bob the Farmer with tablets that are made for him (harness). Why no search found it (365.8 h; by hand 352.6 h after 40 s of search):
# 1. thirteen hours of Fishing with Octopus and Pig were there for the money by name, though none of that was ever spent (what they really bring is experience for Summoning): serves gives them that end now, so they get shorter by themselves
# 2. the change needs 3 to 6 s: repair 376.9 h, what is of no use any more goes (excess) 370.1, the money comes from where it comes by the way now (vend) 362.1. Before it got 0.3 s of excess and 0.5 s of forgo, and never vend. A call that has less time left does not try it (it was marked as tried and never came again), but says so (wish_): the next call gets the time.
# 3. a plan that trains little on purpose (under a tenth) only got calls of 1.2 s, and those went into the order of the long steps: a first look at the tablets alone now (direct), and with something big to gain a call of 8 s for it
import sys
d=sys.argv[1]
f=d+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("no.add(x); const s = u[0] === 'sec' && u[3] === 'xp' ? u[4] : this.act(x.a).skill, a = p.snap[k], b = p.snap[k + 1], top = G[s];","no.add(x); const a = p.snap[k], b = p.snap[k + 1], wants = z => z >= 0 && G[z] > 0 && b[1].xp[z] > a[1].xp[z] + 1 && b[1].xp[z] <= G[z] + 1; let s = u[0] === 'sec' && u[3] === 'xp' ? u[4] : this.act(x.a).skill; if (!wants(s) && wants(this.SUM)) s = this.SUM; const top = G[s];")
r("const put = (p, k, x, c, gain = 0) => { const M = no.get(x),","const wait = (p, gain) => { this.wish_ = Math.max(this.wish_ || 0, gain / p.T); return undefined }, put = (p, k, x, c, gain = 0) => { const big = long && gain > 0.02 * p.T; if (big && end - Date.now() < (direct ? 3500 : 300)) return wait(p, gain); const M = no.get(x),")
r("if (!won && near && long && gain > 0.015 * p.T && end - Date.now() > 1200) {","if (!won && near && big && end - Date.now() < 1200) { M.delete(c); return wait(p, gain) } if (!won && near && long && gain > 0.015 * p.T && end - Date.now() > 1200) {")
r("if (ok) { const y = this.forgo(this.excess(this.lessen(q) || q, 0.3), 0.5, () => {}).p; if (this.score(y) < this.score(p) - 1e-6) won = y } } return won }","if (ok) { const y = this.amends(this.lessen(q) || q, p, big); if (this.score(y) < this.score(p) - 1e-6) won = y; else if (big && this.score(y) < 1.03 * this.score(p)) this.offer().side.push({ p: y, n: 'tabs', t: 2, s: this.score(y) }) } } return won }")
r("const q = put(p, k, x, c, w0); for (const y of W) {","const q = put(p, k, x, c, w0); if (q === undefined) continue; for (const y of W) {")
r("  harness(p, end, tries = 40) {","  harness(p, end, tries = 40, direct = false) {")
r("this.leash = 0; try {\n      let B = long ? this.hind_ : null;","direct &&= long; this.leash = 0; this.wish_ = 0; try {\n      let B = long && !direct ? this.hind_ : null;")
r("const top = this.gXp[SM], k = !B && top > 0 ?","const top = direct ? 0 : this.gXp[SM], k = !B && top > 0 ?")
r("? this.drilled(best) : -1, much = drill > 0.1; if (drill >= 0 && (","? this.drilled(best) : -1, few = drill <= 0.1 && this.lengthy(best), wish = few && this.wish_ > 0, look = few && !wish && S.seen !== best, much = drill > 0.1 || wish; if (drill >= 0 && !(wish && left < 5 && secs > 6) && (")
r("const most = Math.min(much ? 6 : 1.2, left), p = this.harness(best, Date.now() + 1000 * most),","const most = Math.min(wish ? 8 : much ? 6 : 1.2, left), p = this.harness(best, Date.now() + 1000 * most, 40, wish || look),")
r("if (!much || d < 0.95 * most) S.tabbed = best; {","if (look) S.seen = p; else if (!(this.wish_ > 0) && (!much || d < 0.95 * most)) S.tabbed = best; {")
r("  /* Summoning is best trained by the way: every tablet","""  /* Plan q right after a great change to p (tablets for 42 hours of Bob the Farmer): what is of no use any more goes, the money comes from where it comes by the way now, what can be left out is. As soon as it is better than p that is enough, and what stays far behind is given up */
  amends(q, p, big) {
    const s = this.score(p) - 1e-6; let y = this.excess(q, big ? 1.5 : 0.3); if (this.score(y) < s) return y; if (big && this.score(y) < 1.05 * s) { y = this.vend(y, 1.5); if (this.score(y) < s) return y } return !big || this.score(y) < 1.03 * s ? this.forgo(y, big ? 0.8 : 0.5, () => {}).p : y
  }
  /* Summoning is best trained by the way: every tablet""")
open(f,'w').write(s); print('ok')
