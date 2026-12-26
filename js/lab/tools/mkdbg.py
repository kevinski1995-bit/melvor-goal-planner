import sys,shutil,os
src,dst=sys.argv[1:3]
if not os.path.isdir(dst): os.mkdir(dst)
for f in os.listdir(src): shutil.copy(src+'/'+f,dst+'/'+f)
s=open(dst+'/worker.js').read()
def r(a,b,must=True):
    global s
    c=s.count(a)
    if c!=1:
        print('count',c,a[:70]); 
        if must: sys.exit(1)
        return
    s=s.replace(a,b)
r("const post = (stage) => { spared = RESERVE;","const post = (stage) => { const D0 = Date.now(), dbg = z => console.error('DBG', stage, z, ((Date.now() - D0) / 1000).toFixed(1), 'el', el().toFixed(1), 'T', (best.T / 3600).toFixed(2), best.genes.length); dbg('start'); spared = RESERVE;")
r("P.roomed_ = roomed = best.T } if (P.groom) try {","P.roomed_ = roomed = best.T } dbg('roomy'); if (P.groom) try {",False)
r("P.roomed_ = roomed = best.T } tell(); const chk","P.roomed_ = roomed = best.T } dbg('roomy'); tell(); const chk",False)
r("console.error('groom', e) } tell(); const chk","console.error('groom', e) } dbg('groom'); tell(); const chk",False)
r("P.slims = slims; if (!plays) return; best = long ?","P.slims = slims; dbg('repair ' + plays); if (!plays) return; best = long ?")
r("const won = fixed(P, best); sent = won.T;","dbg('glue'); const won = fixed(P, best); sent = won.T; dbg('fixed');")
open(dst+'/worker.js','w').write(s)
