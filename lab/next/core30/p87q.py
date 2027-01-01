#!/usr/bin/env python3
"""p87q.py <js/>: a fight that the best outfits of the short form lose in the last attempt was given up although another weapon wins it (Legaran Wurm with the Ragnar instead of the Glacia Godsword: 393 h of other fights to get better gear): then the real fight is asked for the other weapons too."""
import sys
J=sys.argv[1]
def rep(f,a,b,n=1):
    s=open(J+'/'+f).read(); assert s.count(a)==n,(f,s.count(a),a[:90]); open(J+'/'+f,'w').write(s.replace(a,b))
s=open(J+'/arms.js').read(); i=s.index("    if (!real || near.length < 2) z = made(best); else {"); j=s.index("    C.set(key, z); return z\n",i); old=s[i:j]; assert old.count('BRINK')==1 and len(old)<1700,(len(old),old.count('BRINK'))
open(J+'/arms.js','w').write(s[:i]+"""    if (!real || near.length < 2 && !end) z = made(best); else {
      let top = -Infinity, low = 9, cur = best, won = null; const ask = o => { this.brink = 9; const q = made(o), r = real(q, lv, K); if (r > top) { top = r; z = q; won = o } if (r < -1e8 && this.brink < low) { low = this.brink; cur = o } return r }; near.forEach(ask); z ||= made(best)
      if (end && top < -1e8) {      // the real fight is lost with all of them: with other weapons too? If it is by a hair, other pieces one after the other can win it (more hitpoints, more resistance, or a faster blow, so a stun is over before the next one of the boss)
        for (const o of more) if (!near.includes(o)) ask(o)
        for (let n = 0; n < 6 && (top > -1e8 || n < 4 && low < (n ? NEARLY : BRINK)); n++) {      // won: on with the best of them, as long as it gets faster
          const o = top > -1e8 ? won : cur, b = low, v = top; for (const [s, l] of G.slots) if (!held.has(s) && !(me && me.slot === s)) { const c0 = o.P.get(s), t = c0 ? sub(o.tot, c0.f) : o.tot; for (const y of [...l, null]) { if (y === c0 || !y && !c0 || y && (o.pas && o.pas.e === y.e || s === 'Shield' && o.W.two)) continue; const P = new Map(o.P); if (y) P.set(s, y); else P.delete(s); ask({ ...o, P, tot: y ? add(t, y.f) : t }) } }
          if (v > -1e8 ? top < v + 1e-3 : top < -1e8 && low > b - 1e-4) break
        }
      }
    }
"""+s[j:])
rep('arms.js',"const T = this.T, lv = lvA.map(l => l < 10 || l > 98 ? l : l - l % 4), at = T.styles[sid].at, ab =","const T = this.T, end = real && tank === (T.mon[a.mon].afflict || a.dung !== undefined && T.dung[a.dung].mons.some(y => T.mon[y[0]].afflict) ? 4 : 3) /* the last attempt: with the levels as they are */, lv = end ? lvA : lvA.map(l => l < 10 || l > 98 ? l : l - l % 4), at = T.styles[sid].at, ab =")
rep('arms.js',"const BRINK = 1.4","const NEARLY = 1.2, BRINK = 1.4")
print('p87q ok')
