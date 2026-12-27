#!/usr/bin/env python3
"""p59j.py <js folder>: a fight that is lost by a hair with the gear that takes most damage away may be won with one piece exchanged: boots with 8 % more resistance made the own blow a tenth of a second slower than the ones before, so the stun of a boss outlasted
its next blow (a stunned player takes 30 % more), and the Earth God Dungeon was lost from the moment those boots were found. The repair then went on with five million bronze throwing knives (item_Guardian_Amulet 336 h -> 4'021 h).
core.js duel: says by how much the hardest blow is too hard (brink); arms.js gearUp: the exchange"""
import sys
d=sys.argv[1]; c=open(d+'/core.js').read(); a=open(d+'/arms.js').read()
def rep(s,x,y,n=1):
    assert s.count(x)==n,(s.count(x),x[:100]); return s.replace(x,y)
c=rep(c,"if (plain && mmh * (1 - red) >= hp) return null","if (plain && mmh * (1 - red) >= hp) { this.brink = mmh * (1 - red) / hp; return null }")
c=rep(c,"if (!sick || !(l >= 1) || a.dun || !a.mon || a.mon.startsWith('dark:')) return null;","if (!sick || !(l >= 1) || a.dun || !a.mon || a.mon.startsWith('dark:')) { this.brink = big / hp; return null }")
a=rep(a,"z ||= made(best) } C.set(key, z); return z",
"""z ||= made(best) }
    if (real && tank === (T.mon[a.mon].afflict || a.dung !== undefined && T.dung[a.dung].mons.some(y => T.mon[y[0]].afflict) ? 4 : 3)) { this.brink = 9; let top = real(z, lv, K); if (top < -1e8 && this.brink < BRINK) for (const [s, l] of G.slots) {      // lost by a hair in the last attempt too: one piece exchanged can win it (a faster blow, so a stun is over before the next one of the boss)
      if (held.has(s) || me && me.slot === s) continue; const cur = best.P.get(s); for (const y of [...l, null]) { if (y === cur || !y && !cur || y && (best.pas && best.pas.e === y.e || s === 'Shield' && best.W.two)) continue; const P = new Map(best.P); if (y) P.set(s, y); else P.delete(s); const t = cur ? sub(best.tot, cur.f) : best.tot, q = made({ ...best, P, tot: y ? add(t, y.f) : t }), r = real(q, lv, K); if (r > top) { top = r; z = q } }
    } }
    C.set(key, z); return z""")
a=rep(a,"const better = (y, x, same) =>","const BRINK = 1.4      // the hardest blow against the hitpoints: a stun makes 1.3 of it\nconst better = (y, x, same) =>")
open(d+'/core.js','w').write(c); open(d+'/arms.js','w').write(a); print('p59j ok')
