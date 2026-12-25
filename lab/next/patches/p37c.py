# p37c: zeal: long fights with other prayers, potions or tablets, most promising first (one change of a variant at random found them too rarely); job of strive (first job, too) and grind
import sys
D=sys.argv[1]; f=f'/tmp/m17/{D}/search.js' if '/' not in D else D+'/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
new=open('/tmp/m17/pio.js').read(); assert new.startswith('  /* the skill a fight') and new.endswith('  }\n')
a="  /* What one part of a list for several goals opens for the others:"
rep(a,new+a)
rep("style: [3, (p, s) => this.restyle(p, s)] }","style: [3, (p, s) => this.restyle(p, s)], zeal: [1.5, (p, s) => this.zeal(p, s)] }")
rep("...this.stylish() ? [['style', 0.03]] : [], ['anneal', 0.02]","...this.stylish() ? [['style', 0.03]] : [], ...best.genes.some(x => x.k === 'do' && x.a !== 'AGI' && this.styleof(x) >= 0) ? [['zeal', 0.02]] : [], ['anneal', 0.02]")
rep("todo: [...this.stylish() ? ['style'] : [], 'left',","todo: [...this.stylish() ? ['style'] : [], 'zeal', 'left',")
rep("...this.stylish() ? { style: [8, (p, s) => this.restyle(p, s)] } : {}, quest:","...this.stylish() ? { style: [8, (p, s) => this.restyle(p, s)] } : {}, ...best.genes.some(x => x.k === 'do' && x.a !== 'AGI' && this.styleof(x) >= 0) ? { zeal: [6, (p, s) => this.zeal(p, s)] } : {}, quest:")
rep("...few ? [...this.stylish() ? ['style'] : [], 'omit', 'forgo',","...few ? [...this.stylish() ? ['style'] : [], 'zeal', 'omit', 'forgo',")
rep("...!few && this.stylish() ? ['style'] : [], 'ration',","...!few && this.stylish() ? ['style'] : [], ...few ? [] : ['zeal'], 'ration',")
open(f,'w').write(s)
