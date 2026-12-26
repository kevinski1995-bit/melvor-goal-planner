# p52y: the race of several beginnings gave every list 3 s, long ones (500 blocks) were not mended by then and all of them were lost: the first one gets time for its length, the others by what the first one took
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("let top = Infinity, sum = 0, made = Infinity; for (let n = lists.length;","let top = Infinity, sum = 0, made = Infinity, took = 0, lost = 0; for (let n = lists.length;")
r("this.slims = false; this.due = Date.now() + 3000; try { if (!this.repair(a, 1.35 * made, 0, 400)) continue; raw = a }","this.slims = false; this.due = Date.now() + 1000 * Math.max(3, Math.min(8, took)); try { if (!this.repair(a, 1.35 * made, 0, 400)) continue; raw = a }")
r("this.due = t + 1000 * Math.max(3, 2 * each); this.par = l.length ? made : 0; try {","this.due = t + 1000 * Math.max(3, 2 * each, l.length ? Math.min(10, 1.5 * took) : lost < 2 ? Math.min(20, g.length / 30) : 0); this.par = l.length ? made : 0; try {")
r("if (raw && (!z.p || raw.T < z.p.T)) z.p = raw; if (!z.p) continue","if (raw && (!z.p || raw.T < z.p.T)) z.p = raw; if (!z.p) { lost++; continue } if (!l.length) took = (Date.now() - t) / 1000")
r("const was = this.lines, mix = this.mix, l = []; let top = Infinity, sum = 0, made = Infinity, took = 0, lost = 0;","const was = this.lines, mix = this.mix, l = [], begun = Date.now(); let top = Infinity, sum = 0, made = Infinity, took = 0, lost = 0;")
r("for (const f of lists) {\n      this.lines = null; this.slotsBy = null; let raw = null;","for (const f of lists) {\n      if (l.length && Date.now() - begun > 1000 * Math.max(secs, 3 * took)) break      // (long lists: the first ones are the likely ones)\n      this.lines = null; this.slotsBy = null; let raw = null;")
open(p,'w').write(s); print('ok')
