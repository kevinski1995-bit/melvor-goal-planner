import sys
src,dst=sys.argv[1],sys.argv[2]; s=open(src+'/arms.js').read()
a="const ask = o => { this.brink = 9; const q = made(o), r = real(q, lv, K);"; assert s.count(a)==1
s=s.replace(a,a+" if (global.DBG) console.log('     ask tank', tank, 'tell', o.v.toFixed(3), 'die', (o.die || 0).toFixed(3), 'real', r < -1e8 ? 'lost ' + this.brink.toFixed(3) : r.toFixed(4), this.last_ || '', q[1].map(e => this.T.items[e.i].replace(/melvor.:/, '')).join(' '));")
a2="more.sort((x, y) => y.v - x.v);"; assert s.count(a2)==1
s=s.replace(a2,a2+" if (global.DBG && real) console.log('   gearUp', a.key, 'tank', tank, 'end', end, 'wx', K.wx, 'lam', K.lam, 'loot', K.loot, 'more', more.map(o => o.v.toFixed(3) + (o.W.e ? ' ' + this.T.items[o.W.e.i].split(':').pop() + (o.W.am ? '+' + this.T.items[o.W.am.i].split(':').pop() : '') : '')).join(' | '));")
open(dst+'/arms.js','w').write(s)
