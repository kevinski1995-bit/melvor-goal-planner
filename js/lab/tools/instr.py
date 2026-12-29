# instr.py <dist in> <dist out>: a copy of a built mod whose worker prints what takes how long
import sys,os,glob,re
a,b=sys.argv[1],sys.argv[2]
os.makedirs(b,exist_ok=True)
for f in glob.glob(a+'/*'):
    t=os.path.join(b,os.path.basename(f))
    if os.path.lexists(t): os.remove(t)
    if not f.endswith('worker.js'): os.symlink(os.path.abspath(f),t)
s=open(a+'/worker.js').read()
def r(x,y,n=1):
    global s
    assert s.count(x)==n,(s.count(x),x[:80]); s=s.replace(x,y)
r("LIVE: '40' }","LIVE: '40', LOG: '1' }")
r("const post = (stage) => {","const T00 = Date.now(); const TIMES = {}; const wrap = (o, n) => { const f = o[n]; o[n] = function (...l) { const t = Date.now(), d = wrap.d || 0; wrap.d = d + 1; const was = l[0] && l[0].T; try { const z = f.apply(this, l); return z } finally { wrap.d = d; const ms = Date.now() - t; if (ms > 100) console.log(' '.repeat(2 * d) + ((t - T00) / 1000).toFixed(1) + ' ' + n, ms + ' ms', typeof l[1] === 'number' ? 'secs ' + l[1].toFixed(1) : '', was ? (was / 3600).toFixed(2) : '') } } }; for (const n of ['launch', 'strive', 'roomy', 'forgo', 'tidy', 'cutback', 'relay', 'press', 'anneal', 'brush', 'resume', 'adopt', 'hoist', 'omit', 'sooner', 'glue', 'repair', 'estimate', 'look', 'branch', 'mainly', 'rivals', 'score', 'clean', 'gather', 'worth']) if (GoalSearch.prototype[n] && !GoalSearch.prototype[n].wrapped) { wrap(GoalSearch.prototype, n); GoalSearch.prototype[n].wrapped = true } const post = (...l) => { const t = Date.now(); try { return post_(...l) } finally { console.log(((t - T00) / 1000).toFixed(1) + ' POST', l[0], Date.now() - t, 'ms') } }; const post_ = (stage) => {")
open(b+'/worker.js','w').write(s)
