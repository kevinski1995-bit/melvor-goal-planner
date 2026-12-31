#!/usr/bin/env python3
"""mk78e.py: writes p78e.py from sowlib7.js (without the messages)"""
import re
s=open('/tmp/m17/sowlib7.js').read()
def body(name):
    a=s.index(f"  P.{name} = function ("); b=s.index("\n  }\n",a)+5; t=s[a:b]; return re.sub(rf"^  P\.{name} = function \(",f"  {name}(",t)
mix=body('herbmix'); sow=body('sow')
# messages out
lines=[]
for l in sow.split('\n'):
    if l.lstrip().startswith("log('sow: brewing'"): continue
    lines.append(l)
sow='\n'.join(lines)
sow=sow.replace("nm = i => this.T.items[i].replace(/.*:|_Herb|_Seed/g, ''), ","")
a=sow.index("    if (Z) { log('  thief'"); b=sow.index("      const names = new Set();",a); sow=sow[:a]+"    if (Z) {\n"+sow[b:]
sow=re.sub(r"if \(n\+\+ < 8\) log\(.*?toFixed\(2\)\); if \(n > 3\) continue","if (n++ > 2) break",sow)
sow=re.sub(r" log\('     no seeds of'.*?'h of the thief'\);","",sow)
sow=re.sub(r"if \(!ok\) \{ log\('  ', id.*?; continue \} const T0 = q\.T","if (!ok) continue",sow)
sow=re.sub(r" const t1 = Date\.now\(\); z = this\.excess"," z = this.excess",sow)
sow=re.sub(r"\n      log\('  ', id, .*?'s'\)\n","\n",sow)
sow=sow.replace("t0 = Date.now(), low0 = 0, ","").replace("this.aloft_(","this.aloft(")
sow=sow.replace("if (b[2] > 0.7 * q * (rare.get(i) || 1e9)) { continue }","if (b[2] > 0.7 * q * (rare.get(i) || 1e9)) continue;")
assert 'log(' not in sow and 'log(' not in mix, re.findall(r".{60}log\(.{60}",sow+mix)
assert 'nm(' not in sow
head=r'''#!/usr/bin/env python3
"""p78e (js/search.js): `sow`, new: the mixture of potions for what the plots and the thief bring in the length that the plan ends up with (`herbmix`); seeds when they cost least, and only where the thief would take longer for the herbs; potions for GP and what gathers herbs for
them go as well; purchases that ask for a high level in Herblore (its cape) come after it. In plans of more than 300 blocks (`grind`) it is the first job: all skills 99 from kko's game: 2711 -> 1575 h in 20 s"""
import sys
D=sys.argv[1]; n=0
def patch(name,l):
    global n; f=f'{D}/{name}'; s=open(f).read()
    for a,b,*c in l:
        c=c[0] if c else 1; assert s.count(a)==c,(name,s.count(a),a[:90]); s=s.replace(a,b); n+=1
    open(f,'w').write(s)
'''
new=r'''  /* the most seeds of herb z that have to be there at once until its plots have grown so many herbs: from mastery 60 on they bring back what they take */
  seedling(z, st, herbs) { const n0 = (st.fm || this.farm.start).n[z.j]; let n = n0, q = 0; do { if (z.Y.length <= n + 1) this.tended(z, n + 32); q = Math.max(q, z.B[n] - z.B[n0] + z.per); n++ } while (n < n0 + 6000 && z.Y[n] - z.Y[n0] < herbs); return q }
  /* the herb that action a uses (index of the item), -1: none */
  herbOf(a) { const z = (a.inp || []).find(z => this.leaf[z[0]]); return z ? z[0] : -1 }
  /* The potions to brew for the experience up to `top`, from X0 on, in a plan that takes `rest` seconds without them: herbs come from the plots while everything else goes on (as many as they grow in that time), and what is missing from the thief who has all kinds.
     R: mixtures of one or two for the plots, the quickest first: { t: seconds, l: [[potion, experience], ..], miss: experience left for the thief }. T: how long the plan ends up with the first of them (the longer it is, the more has grown) */
'''+mix+r'''  /* Herbs come from the plots as well (T.farm), whatever the player does meanwhile: the later a potion is brewed, the more of it has grown, up to twelve times as much per harvest. So brewing for the experience goes to the end of the plan, steps that only gather herbs for it go
     (what is missing then is made up for), potions for GP too, and the seeds that the plots lack until they keep themselves up are got when they cost least (gene 'sow', only while this is tried: it asks for them). With the potions the plan has now, and with the best mixtures.
     No single change finds this */
'''+sow
open('/tmp/m17/p78e.py','w').write(head+"NEW = r'''"+new+"'''\n"+r'''s=open(f'{D}/search.js').read(); a=s.index("  /* the most seeds of herb z that have to be there at once"); b=s.index("  /* Summoning is best trained by the way:"); s=s[:a]+NEW+s[b:]; open(f'{D}/search.js','w').write(s)
patch('search.js',[
 ("  aloft(l, xp) {\n    const SM = this.SUM, G = this.goal,","  aloft(l, xp, SM = this.SUM) {\n    const G = this.goal,"),
 ("  /* the blocks l without purchases that ask for more than xp in Summoning (its cape);","  /* the blocks l without purchases that ask for more than xp in Summoning or another skill (its cape);"),
 ("this.farm !== null && S.sown !== best && left > 1.5 && S.count.forgo && thrives('sow', 0.06, 0.4)","this.farm !== null && S.sown !== best && left > 1.5 && (!S.count.sow || S.count.forgo) && thrives('sow', 0.06, 0.4)"),
 ("const p = this.sow(best, Math.min(6, left)), s","const p = this.sow(best, Math.min(8, left)), s"),
 ("first: [...this.lengthy(best) ? ['armour', 'tabs', 'excess'] : [],","first: [...this.farm !== null ? ['sow'] : [], ...this.lengthy(best) ? ['armour', 'tabs', 'excess'] : [],"),
 ("    const J = { ...this.SUM >= 0 && this.gXp[this.SUM] > 0 ? { tabs:","    const J = { ...this.farm !== null ? { sow: [best.genes.length > 700 ? 40 : 16, (p, s) => this.sow(p, s)] } : {}, ...this.SUM >= 0 && this.gXp[this.SUM] > 0 ? { tabs:"),
])
print(n,'changes')
''')
