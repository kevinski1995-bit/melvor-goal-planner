# p25m.py <js dir with p25l>: only training that needs nothing from the stock can work for money for a time (what a block for money uses has to be made for it, else it would sell the stock in another form)
import sys
D=sys.argv[1]
def edit(f,l):
    s=open(D+'/'+f).read()
    for a,b,n in l:
        assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(D+'/'+f,'w').write(s)
edit('planner.js',[
("/^(xp|mxp|sec|pool|fill)$/.test(x.u[0]) && this.act(x.a).kind !== 'combat' }","/^(xp|mxp|sec|pool|fill)$/.test(x.u[0]) && this.act(x.a).kind !== 'combat' && !(this.act(x.a).inp || []).length && !this.supplies(this.act(x.a), x.c || 0).some(i => !this.glove.has(i)) }",1),
])
