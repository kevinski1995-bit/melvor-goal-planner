"""p83o (on js83r): with plots, herbs are not for sale while the goal asks for Herblore: a purchase that was a few GP short sold the last 1'300 Mantalyme Herbs (31'000 GP, six minutes of stealing), and 35 crops later on had to replace them (8 h)"""
import sys
D=sys.argv[1].rstrip('/')+'/'; p=D+'core.js'; s=open(p).read()
a='''for (let i = 0; i < this.nI; i++) if (this.grain[i]) this.keep[i] = BIG
'''
assert s.count(a)==1,s.count(a); s=s.replace(a,a.rstrip('\n')+'''; if (this.farm && this.brews_) for (const i of this.farm.of.keys()) this.keep[i] = BIG      // (herbs: every one that is sold has to grow once more)
'''); open(p,'w').write(s); print('ok core')
