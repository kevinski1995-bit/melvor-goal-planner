# dup.py <js dir>: methods defined twice in search.js / planner.js / core.js (the later one silently wins), and properties that have the name of a method
import re,sys
from collections import Counter
bad=0; meth=set(); txt=''
for f in ('core.js','planner.js','search.js'):
    s=open(sys.argv[1]+'/'+f).read(); txt+=s
    l=re.findall(r'^  (?:async |static |get |set )?([A-Za-z_]\w*)\([^\n]*\) \{',s,re.M); l=[x for x in l if x not in('if','for','while','switch','constructor','catch')]
    for n,c in Counter(l).items():
        if c>1: print('TWICE',f,n,c); bad=1
    meth|=set(l)
for n in sorted(meth):
    if re.search(r'this\.'+n+r'\s*(?:\?\?|\|\||&&)?=(?!=|>)',txt): print('PROPERTY',n)
print('dup end',len(meth))
