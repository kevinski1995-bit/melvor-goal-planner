# over.py <js dir>: methods of classes that extend Search, Planner or Core somewhere in a script and have the same name as one of theirs
import re,sys,glob,os
D=sys.argv[1]; pat=re.compile(r'^  (?:get |set |async |static )?([A-Za-z_]\w*)\(',re.M); base={}
def methods(txt,cls):
    m=re.search(r'class '+cls+r'\b[^{]*\{',txt)
    if not m: return set()
    i=m.end(); d=1; j=i
    e=re.search(r'\n\}',txt[i:]); return set(pat.findall(txt[i:i+e.start()+1]))-{'constructor','if','for','while','switch','return'}
src={f:open(f).read() for f in glob.glob(D+'/*.js')}
core=methods(src[D+'/core.js'],'Core'); plan=methods(src[D+'/planner.js'],'Planner'); sear=methods(src[D+'/search.js'],'Search')
print('Core',len(core),'Planner',len(plan),'Search',len(sear),'Search over Planner/Core:',sorted(sear&(plan|core)),'Planner over Core:',sorted(plan&core))
allb=core|plan|sear
for f,t in src.items():
    for m in re.finditer(r'class (\w+) extends (\w+)',t):
        c,b=m.group(1),m.group(2)
        if os.path.basename(f) in('search.js','planner.js','core.js'): continue
        s=methods(t,c)&allb
        if s: print(os.path.basename(f),c,'extends',b,sorted(s))
# mixins: files that hang methods on Core.prototype or Planner.prototype (arms.js ...): a method of the same name in Core, Planner or Search wins or loses by chance (Denkfehler 86: `plainly`)
mix={}
for f,t in src.items():
    m=re.search(r'Object\.assign\((Core|Planner|Search)\.prototype',t)
    if m: mix[os.path.basename(f)]=set(pat.findall(t[m.end():]))-{'if','for','while','switch','return'}
print('mixins',{k:len(v) for k,v in mix.items()},'clash:',{k:sorted(v&allb) for k,v in mix.items() if v&allb},{(a,b):sorted(mix[a]&mix[b]) for a in mix for b in mix if a<b and mix[a]&mix[b]})
