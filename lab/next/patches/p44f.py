# p44f: sync: all lists of the same kind (it was compiled anew 17 times a second)
import sys
d=sys.argv[1]
def patch(f,l):
    p=d+'/'+f; s=open(p,encoding='utf8').read()
    for a,b,*n in l:
        n=n[0] if n else 1; assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
patch('core.js',[
("autosOf(s) { const M = this.autoS_ ||= []; return M[s] ||= this.autos.filter(z => z.k === 'item' || (z.k === 'pool' ? z.s === s : z.k === 'half' ? this.T.mskill[z.m] === s : z.ms.some(m => this.T.mskill[m] === s))) }",
 "autosOf(s) { const M = this.autoS_ ||= this.T.skills.map((_, s) => { const l = [null]; l.pop(); for (const z of this.autos) if (z.k === 'item' || (z.k === 'pool' ? z.s === s : z.k === 'half' ? this.T.mskill[z.m] === s : z.ms.some(m => this.T.mskill[m] === s))) l.push(z); return l }); return M[s] }      // ([null], emptied: a list that starts as [] is of another kind as long as it is empty)"),
])
