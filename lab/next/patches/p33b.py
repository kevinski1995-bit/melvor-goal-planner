# p33b.py <js dir>: ration and unspent as moves of the search (from /tmp/m17/rat.js), work in grind
import sys,re
d=sys.argv[1].rstrip('/')+'/'
src=open('/tmp/m17/rat.js').read()
i=src.index("Object.assign(Search.prototype, {\n")+len("Object.assign(Search.prototype, {\n"); j=src.rindex("\n})")
out=[]
for l in src[i:j].split('\n'):
    if l=='  },': l='  }'
    elif re.match(r"^  [a-z]\w*\(.*\) \{.*\},$",l): l=l[:-1]
    out.append(l)
body='\n'.join(out).replace('OPEN','HERE')
s=open(d+'search.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
a="  /* A long plan (some hundred blocks) goes on for secs seconds: single kinds of work"
assert s.count(a)==1
s=s.replace(a,body+"\n"+a)
r("'outset', 'excess', 'shed', 'vend',","'outset', 'excess', 'ration', 'unspent', 'shed', 'vend',")
r("excess: [6, (p, s) => this.excess(p, s)],","excess: [6, (p, s) => this.excess(p, s)], ration: [12, (p, s) => this.ration(p, s)], unspent: [12, (p, s) => this.unspent(p, s)],")
assert 'HERE' not in s.replace(body,'')
i=s.index('\nconst OPEN = '); s=s[:i]+'\nconst HERE = () => true      // everything at hand, but only what the player may use by now'+s[i:]
open(d+'search.js','w').write(s)
