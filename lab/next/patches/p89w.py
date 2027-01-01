# p89w.py <js folder>: Denkfehler 144. A fight for Ranged 99 brings Slayer as well. The fights that were there for Slayer stayed as long as before, and the plan ended with a million experience too much: lessen (so far only for Summoning)
# now makes the steps shorter that are there for a goal skill with too much at the end. Ranged + Prayer + Slayer 99: 333.8 -> 322.0 h at once
import sys
d=sys.argv[1]; p=d+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("  /* More experience of skill s at the end of plan p than the goal asks for: the steps that are there for it get shorter,", """  /* What later steps bring beside what they are for makes earlier ones longer than they have to be: a fight for Ranged 99 brings Slayer, and the fights for Slayer before it go on as if it did not. Every goal skill with more at the end than asked for (Summoning: curb): the
     steps that are there for it get shorter (lessen). What did not help is not tried again until the plan has another length or there is clearly more too much. Returns the best plan */
  surfeit(p, secs = 1) {
    const end = Date.now() + 1000 * secs, no = this.surfeit_ ||= new Map(), G = this.goal.xp.map(z => z[0]).filter(s => s !== this.SUM && this.gXp[s] > 0); if (!G.length) return p
    for (let n = 0, more = true; more && n < 8; n++) { more = false; const B = p.snap[p.genes.length][1].xp, l = G.map(s => [s, B[s] - this.gXp[s]]).filter(([s, x]) => { const z = no.get(s); return x > 2e-3 * this.gXp[s] && !(z && Math.abs(z[0] / p.T - 1) < 0.004 && x < 1.3 * z[1]) }).sort((a, b) => b[1] / this.gXp[b[0]] - a[1] / this.gXp[a[0]])
      for (const [s, x] of l) { if (Date.now() > end) return p; const q = this.lessen(p, p.T - 1, s, 60); if (q) { p = q; more = true; break } no.set(s, [p.T, x]) } }
    return p
  }
  /* More experience of skill s at the end of plan p than the goal asks for: the steps that are there for it get shorter,""")
r("return this.curbs_ ? p : this.curb(p, Math.max(0.3, (end - Date.now()) / 1000))", "if (this.curbs_) return p; p = this.surfeit(p, Math.max(0.3, (end - Date.now()) / 1000)); return this.curb(p, Math.max(0.3, (end - Date.now()) / 1000))")
open(p,'w').write(s); print('ok')
