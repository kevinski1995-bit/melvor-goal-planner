# p37m: rival looks up which monsters are worth a look (near_, about the same levels) instead of fighting blow by blow against all of them for every new plan
import sys
D=sys.argv[1]; f=f'/tmp/m17/{D}/search.js'; s=open(f).read(); new=open('/tmp/m17/riv6.js').read()
i=s.index("\n  rival(p, secs"); c=s.rfind("  /* Long fights for experience against another monster.", 0, i); assert c > 0 and i - c < 1200, (c, i)
j=s.index("\n  }\n", i)+5; s=s[:c]+new.rstrip('\n')+'\n'+s[j:]
assert s.count("\n  rival(p, secs")==1 and s.count("  foes(style)")==1
open(f,'w').write(s); print('p37m ok')
