#!/usr/bin/env python3
"""mkdbg.py <dist from> <new dist>: a build whose worker tells what sow does (NOTE SOW, TAIL, ENDS, LONG, REFIT, GRIND)"""
import sys,shutil,os
A,B=sys.argv[1:3]; assert not os.path.exists(B); shutil.copytree(A,B); p=B+'/worker.js'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("  sow(p, secs = 4) {\n","  sow(p, secs = 4) { const t9 = Date.now(), r = this.sow9(p, secs); console.log('NOTE SOW', secs, (p.T / 3600).toFixed(2), p.genes.length, 'gleans', this.gleans(p).toFixed(3), '->', (r.T / 3600).toFixed(2), ((Date.now() - t9) / 1000).toFixed(1), 'gleans', this.gleans(r).toFixed(3), [...(this.sows_ || [])].map(z => z[0] + ' ' + (z[1] / 3600).toFixed(1)).join(' | ')); return r }\n  sow9(p, secs = 4) {\n")
a="      if (!ok) continue\n      let z = q; if (z.genes.some(x => x.k === 'sow'))"
r(a,"      { const n = q.snap.length, m = []; for (let k = 0; k + 1 < n; k++) { const d = q.snap[k + 1][0] - q.snap[k][0]; if (d > 72000) m.push(k + ' ' + (q.snap[k][0] / 3600).toFixed(0) + 'h +' + (d / 3600).toFixed(0) + 'h ' + (q.genes[k].a || q.genes[k].k) + ' ' + JSON.stringify(q.genes[k].u || '')) } console.log('NOTE   TAIL', id, ok ? (q.T / 3600).toFixed(2) : 'failed ' + JSON.stringify(q.why || this.why).slice(0, 120), ((Date.now() - t) / 1000).toFixed(1), 'SLOTS', JSON.stringify(this.slotsBy), JSON.stringify((many || []).map(z => { const k = q.snap.findIndex(y => y[1].bank >= z[1]); return [Math.round(z[0]), z[1], z[2] || 0, k < 0 ? -1 : Math.round(q.snap[k][0])] })), 'tardy', this.slotsBy ? this.tardySlots(q) : 0, 'T', q.T && (q.T / 3600).toFixed(1), 'top', (1.4 * p.T / 3600).toFixed(1), 'last', (q.snap[q.snap.length - 1][0] / 3600).toFixed(1), q.snap.length, q.genes.length, 'done', this.done(q.snap[q.snap.length - 1][1])) }\n"+a)
r("  refit(genes, secs, say = null) {\n","  refit(genes, secs, say = null) {\n    console.log('NOTE REFIT', genes.length, secs, this.farm !== null)\n")
r("  grind(best, secs, more = {}, log = 0) {\n","  grind(best, secs, more = {}, log = 0) {\n    console.log('NOTE GRIND', secs, (best.T / 3600).toFixed(2), this.mill ? this.mill.n : 'new')\n")
open(p,'w').write(s)
