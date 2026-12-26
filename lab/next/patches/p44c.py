# p44c: a search and a plan have all their properties from the start (a property that comes later changes the layout and throws away everything compiled so far)
import re,sys,textwrap
d=sys.argv[1]; names=[]; seen=set(['k','kind','what','amt','max','a','b']); meth=set()
for f in ('core','arms','planner','search'):
    s=open(f'{d}/{f}.js',encoding='utf8').read()
    for m in re.finditer(r'\n  (?:async |static |get |set |\*)?([a-zA-Z_][\w]*)\([^\n]*\{',s): meth.add(m[1])
    for m in re.finditer(r'\bthis\.([a-zA-Z_]\w*)\s*(?:=(?!=|>)|\?\?=|\|\|=|\+=|-=|&&=|\+\+)',s):
        if m[1] not in seen: seen.add(m[1]); names.append(m[1])
names=[n for n in names if n not in meth]
p=d+'/core.js'; s=open(p,encoding='utf8').read()
a="  constructor(T, goal) {\n    this.T = link(T);"; assert s.count(a)==1
txt='\n'.join(textwrap.wrap(' = '.join('this.'+n for n in names)+' = undefined',240,initial_indent='    ',subsequent_indent='      ',break_long_words=False))
s=s.replace(a,"  constructor(T, goal) {\n    /* every property that a search ever gets, also those that are only worked out later: a new one changes the layout of the object, and all functions compiled so far are thrown away */\n"+txt+"\n    this.T = link(T);"); open(p,'w',encoding='utf8').write(s)
p=d+'/planner.js'; s=open(p,encoding='utf8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
L="from: null, why: undefined, at: undefined, at_: undefined, last_: undefined, eats_: undefined, meals_: undefined, lows_: undefined, cost_: undefined, fought_: undefined, moves_: undefined, goods_: undefined, gonem_: undefined, over_: undefined, worded: undefined, funds: undefined, kinds: undefined, dues: undefined, sure: undefined, later: undefined"
r("plan(genes = []) { return { genes: genes.slice(), snap: [[0, this.start_]], logs: [], n: [], uses: [], T: Infinity } }",
  "plan(genes = []) { return { genes: genes.slice(), snap: [[0, this.start_]], logs: [], n: [], uses: [], T: Infinity, "+L+" } }")
r("return { genes: p.genes.slice(), snap: p.snap.slice(), logs: p.logs.slice(), n: p.n.slice(), uses: p.uses.slice(), T: p.T, from } }",
  "return { genes: p.genes.slice(), snap: p.snap.slice(), logs: p.logs.slice(), n: p.n.slice(), uses: p.uses.slice(), T: p.T, "+L.replace('from: null','from')+" } }")
r("delete pl[k]; return Object.assign(pl, q) }","pl[k] = undefined; return Object.assign(pl, q) }")
open(p,'w',encoding='utf8').write(s); print(len(names),'fields')
