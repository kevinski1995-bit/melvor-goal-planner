import sys
d=sys.argv[1]; V=open('/tmp/m17/vista5.txt').read().rstrip('\n').replace(" if (S.dry) { S.list = offers; return }","")
assert '*vistas(S)' in V and 'S.dry' not in V
def patch(f, reps):
    p=f'{d}/{f}'; s=open(p).read()
    for a,b in reps:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
patch('search.js',[
 ("  /* Slayer tasks of a whole tier: which monsters are kept,",V+"\n  /* Slayer tasks of a whole tier: which monsters are kept,"),
 ("quest: [2, (p, s) => p.T > 7.2e4 ? this.quest(p, s) : p], remade","quest: [2, (p, s) => p.T > 7.2e4 ? this.quest(p, s) : p], vista: [2, (p, s) => p.T > 7.2e4 ? this.vista(p, s) : p], remade"),
 ("...best.T > 7.2e4 ? [['quest', 0.015]] : []","...best.T > 7.2e4 ? [['quest', 0.015], ['vista', 0.015]] : []"),
 ("(p, s) => this.quest(p, s)], remade: [this.T.step","(p, s) => this.quest(p, s)], vista: [this.T.step ? 10 : 30, (p, s) => this.vista(p, s)], remade: [this.T.step"),
 ("'vend', 'forgo', 'quest', 'remade'","'vend', 'forgo', 'quest', 'vista', 'remade'"),
])
