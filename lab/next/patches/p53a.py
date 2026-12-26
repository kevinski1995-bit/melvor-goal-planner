# p53a: kills of the monsters that only come in the event (Bane): the event is a source of them
import sys
d=sys.argv[1]; p=d+'/planner.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("push(this.byItem, T.event.done, a); if (T.event.pet >= 0)","push(this.byItem, T.event.done, a); for (const k of new Set(T.event.parts.flatMap(([, b]) => T.dung[b.dung].mons.flatMap(([m]) => [T.mon[m].kill, ...(T.mon[m].killw || []).map(z => z[0])])))) if (k !== undefined) push(this.byItem, k, a); if (T.event.pet >= 0)")
open(p,'w').write(s); print('ok')
