# p26z.py <js dir with p26y>: a training step that works for money for a time cannot give way to another way to money where it is there for masteries
import sys
D=sys.argv[1]
s=open(D+'/search.js').read()
a="const M = []; g.forEach((x, k) => { if (x.k !== 'do' || !this.earns(x.u) || x.u[0] === 'goal' || !(len(k) > 1)) return;"; assert s.count(a)==1
s=s.replace(a,"const M = [], trained = new Set(this.goal.mxp.map(z => T.mskill[z[0]])); g.forEach((x, k) => { if (x.k !== 'do' || !this.earns(x.u) || x.u[0] === 'goal' || !(len(k) > 1)) return; const w = this.meant(x.u)[0]; if (/^(mxp|pool|fill)$/.test(w) || w === 'xp' && trained.has(this.act(x.a).skill)) return;")
open(D+'/search.js','w').write(s)
