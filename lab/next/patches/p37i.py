# p37i: rival: long fights against another monster, food and slayer coins that stay until the end cost nothing; job of strive (first job, with zeal at every new best plan) and grind
import sys
D=sys.argv[1]; f=f'/tmp/m17/{D}/search.js' if '/' not in D else D+'/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
new=open('/tmp/m17/riv2.js').read(); assert new.startswith('  /* the fights of an attack style') and new.endswith('  }\n')
a="  /* What one part of a list for several goals opens for the others:"
rep(a,new+a)
rep("ration: [1.5, (p, s) => this.ration(p, s)] }","ration: [1.5, (p, s) => this.ration(p, s)], rival: [2, (p, s) => this.rival(p, s)] }")
rep("[['zeal', 0.02], ['ration', 0.02]] : []","[['zeal', 0.02], ['ration', 0.02], ['rival', 0.02]] : []")
rep("todo: ['style', 'zeal', 'ration', 'left',","todo: ['rival', 'style', 'zeal', 'ration', 'left',")
rep("S.pray = best; const p = this.ration(this.zeal(best, Math.min(1, left)), Math.min(1, left)), s = this.score(p);","S.pray = best; let p = (S.vie = !S.vie) ? this.rival(best, Math.min(1, left)) : this.zeal(best, Math.min(1, left)); p = this.ration(p, Math.min(1, left)); const s = this.score(p);")
rep("{ zeal: [6, (p, s) => this.zeal(p, s)] } : {}, quest:","{ zeal: [6, (p, s) => this.zeal(p, s)], rival: [8, (p, s) => this.rival(p, s)] } : {}, quest:")
rep("['style'] : [], 'zeal', 'omit', 'forgo',","['style'] : [], 'rival', 'zeal', 'omit', 'forgo',")
rep("...few ? [] : ['zeal'], 'ration',","...few ? [] : ['rival', 'zeal'], 'ration',")
open(f,'w').write(s)
