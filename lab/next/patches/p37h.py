# p37h: strive shares prayer points and combat potions among all fights, too (ration; so far only grind did): first job, by weight, and with zeal at every new best plan
import sys
D=sys.argv[1]; f=f'/tmp/m17/{D}/search.js' if '/' not in D else D+'/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("zeal: [1.5, (p, s) => this.zeal(p, s)] }","zeal: [1.5, (p, s) => this.zeal(p, s)], ration: [1.5, (p, s) => this.ration(p, s)] }")
rep("[['zeal', 0.02]] : []","[['zeal', 0.02], ['ration', 0.02]] : []")
rep("todo: ['style', 'zeal', 'left',","todo: ['style', 'zeal', 'ration', 'left',")
rep("S.pray = best; const p = this.zeal(best, Math.min(1, left)), s = this.score(p);","S.pray = best; const p = this.ration(this.zeal(best, Math.min(1, left)), Math.min(1, left)), s = this.score(p);")
open(f,'w').write(s)
