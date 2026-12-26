# p42a.py <js dir>: armour: equipment for all long fights of a plan together, as a job of fray, strive and grind
import sys
D=sys.argv[1]; f=D+'/search.js'; s=open(f).read(); m=open('/tmp/m17/armor_m2.js').read()
a=m.index('  /* Equipment for all fights'); b=m.rindex('})'); body=m[a:b].rstrip()+'\n'
body=body.replace(", HERE = () => true, old = this.armed","; const old = this.armed") if ", HERE = () => true, old = this.armed" in body else body
assert body.count(', F = [], seen = new Map(); for')==1 and body.count('this.slims = false\n    try {')==1
body=body.replace(', F = [], seen = new Map(); for',', F = []; for').replace('this.slims = false\n    try {','this.slims = false; const seen = new Map()      // style -> [pieces looked at, those that help]: after a success only these and what is newly allowed are looked at again\n    try {')
body=body.replace('if (Date.now() > stop) break; const x = g[k]','if (Date.now() > stop) { this.vied = false; break } const x = g[k]').replace('if (Date.now() > end) break; const id =','if (Date.now() > end) { this.vied = false; break } const id =')
assert body.count('this.vied = false')==2, body.count('this.vied = false')
assert 'HERE = () => true' not in body, 'HERE is a const of search.js'
def r(x,y,n=1):
    global s
    assert s.count(x)==n,(s.count(x),x[:80]); s=s.replace(x,y)
r("  /* The passes for the fights in turn: another monster", body+"  /* The passes for the fights in turn: another monster")
r("W = [['rival', 4], ['restyle', 4], ['zeal', 2], ['ration', 1]]","W = [['rival', 4], ['restyle', 4], ['zeal', 2], ['ration', 1], ['armour', 3]]")
r("for (S.still ??= 0; S.still < 4;)","for (S.still ??= 0; S.still < W.length;)")
r("S.vie = ((S.vie ?? (this.mate || 0) - 1) + 1) % 4]","S.vie = ((S.vie ?? (this.mate || 0) - 1) + 1) % W.length]")
r("so on until four of them in a row found nothing","so on until all of them in a row found nothing")
r("((S.still ?? 0) < 4 ? (S.","((S.still ?? 0) < 5 ? (S.")
r("if ((S.still ?? 0) >= 4) S.still = 0;","if ((S.still ?? 0) >= 5) S.still = 0;")
r("rival: [8, (p, s) => this.rival(p, s)] } : {}","rival: [8, (p, s) => this.rival(p, s)], armour: [8, (p, s) => this.armour(p, s)] } : {}")
r("rival: [2, (p, s) => this.rival(p, s)] }","rival: [2, (p, s) => this.rival(p, s)], armour: [2.5, (p, s) => this.armour(p, s)] }")
r("[['zeal', 0.02], ['ration', 0.02], ['rival', 0.02]] : []","[['zeal', 0.02], ['ration', 0.02], ['rival', 0.02], ['armour', 0.02]] : []")
r("...few ? [...this.stylish(best) ? ['style'] : [], 'rival', 'zeal', 'omit', 'forgo',","...few ? [...this.stylish(best) ? ['style'] : [], 'rival', 'zeal', 'armour', 'omit', 'forgo',")
r("...few ? [] : ['rival', 'zeal'], 'ration',","...few ? [] : ['rival', 'zeal', 'armour'], 'ration',")
open(f,'w').write(s); print('ok')
