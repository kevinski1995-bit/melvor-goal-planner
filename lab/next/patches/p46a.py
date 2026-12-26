# p46a: the last step of a stored plan says how far it really went, so that the plan can stand in front of other steps
import sys
d=sys.argv[1]
def patch(f,l):
    p=d+'/'+f; s=open(p,encoding='utf8').read()
    for a,b,*n in l:
        n=n[0] if n else 1; assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
patch('planner.js',[
("\n  secure(p) {","""
  /* a plan is over as soon as its goal is reached, so its last step may ask for far more: Agility 90 in a plan for Agility 80. In front of other steps it would really go on that long. The steps of the plan (played) with an end for the last one that is just reached */
  shut(p) {
    let k = p.genes.length - 1; while (k >= 0 && p.genes[k].k !== 'do') k--; const x = p.genes[k]; if (!x || x.u.length < 3 || typeof x.u[2] !== 'number') return p.genes; const [kind, w, n] = x.u, a = p.snap[k], b = p.snap[k + 1], z = kind === 'mxp' && this.goal.mxp.find(z => z[0] === w); let v = n
    if (kind === 'xp') v = this.gXp[w] > a[1].xp[w] + 1e-3 ? this.gXp[w] + 1e-3 : b[1].xp[w]; else if (kind === 'mxp') v = z && z[1] > a[1].mxp[w] + 1e-3 ? z[1] + 1e-3 : b[1].mxp[w]; else if (kind === 'sec') v = b[0] - a[0]; else if (kind === 'have' && !this.apart(x)) v = Math.max(b[1].items[w], this.gItem[w])
    if (!(v > 0 && v < n * (1 - 1e-6))) return p.genes; const l = p.genes.slice(); l[k] = { ...x, u: x.u.map((y, j) => j === 2 ? v : y) }; return l
  }
  secure(p) {"""),
])
