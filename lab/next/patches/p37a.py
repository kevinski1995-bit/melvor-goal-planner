# p37a: restyle: timed fights become fights until the XP they reach (bouts); what makes up for the XP that a changed fight no longer brings: nothing of its own (the last fight of that skill gets longer), the same fight later, or a later one in the other style; before only the last of the three, often with a slow monster
import sys
D=sys.argv[1]; f=f'/tmp/m17/{D}/search.js' if '/' not in D else D+'/search.js'; s=open(f).read()
a=s.index("  restyle(p, secs = 8, stat = this.restyle_"); b=s.index("stat.to = p.T; return p\n  }\n", a)+len("stat.to = p.T; return p\n  }\n"); old=s[a:b]
assert old.count('\n')<40 and 'vain.get(x).add(b)' in old and 'more = j < 0' not in old
new=open('/tmp/m17/rst4.js').read(); assert new.startswith("  restyle(p, secs = 8") and new.endswith("  }\n")
s=s[:a]+new+s[b:]
c="Here a long fight takes the style of a skill that is trained later, and the first later fight of that skill makes up for what is missing of the first one. The longest fights first"
assert s.count(c)==1
s=s.replace(c,"Here a long fight takes the style of a skill that is trained later; what is then missing of the first skill comes from its last fight, from the same fight later or from the first later one of the other skill. The longest fights first")
open(f,'w').write(s)
