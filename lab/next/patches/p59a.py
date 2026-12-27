#!/usr/bin/env python3
"""p59a.py <js folder>: seeds are never sold (kko, 27.12. 20:34 CET: "seeds sollen nie verkauft werden. Farming braucht diese"): they count nothing for money, each kind keeps its slot, whether it was there before or comes in with a step. Bird Nests and Herb Sacks hold nothing but seeds, so they stay as well"""
import sys
J=sys.argv[1]
def patch(f,l):
    p=J+'/'+f; s=open(p).read()
    for a,b,*n in l:
        n=n[0] if n else 1; assert s.count(a)==n,(f,s.count(a),a[:120]); s=s.replace(a,b)
    open(p,'w').write(s)
patch('core.js',[
 ("    this.sell = this.sellA = Float64Array.from(T.sell);","    /* seeds are never sold, whatever brings them and whatever they are worth: Farming needs them for the herbs (rule of kko, 27.12. 20:34 CET). So they count nothing for money, and each kind has its slot in the bank for good (planner.js: prize). Bird Nests and Herb Sacks hold nothing but seeds */\n    this.grain = Uint8Array.from(T.items, id => /_Seeds?$|:Bird_Nest$|:Herb_Sack$/.test(id) ? 1 : 0); for (let i = 0; i < nI; i++) if (this.grain[i]) T.sell[i] = 0\n    this.sell = this.sellA = Float64Array.from(T.sell);"),
 ("for (const [i] of this.T.gloves) this.keep[i] = BIG\n","for (const [i] of this.T.gloves) this.keep[i] = BIG; for (let i = 0; i < this.nI; i++) if (this.grain[i]) this.keep[i] = BIG\n"),
 ("      this.armed = this.fought =","      this.grain = this.armed = this.fought ="),
])
patch('planner.js',[
 ("this.prize[i] = 0 }      // T.prizes: a bonus piece that can be made again within this time (seconds) need not stay","this.prize[i] = 0; for (let i = 0; i < this.nI; i++) if (this.grain[i]) { this.prize[i] = 1; if (!(this.enough[i] > 0)) this.enough[i] = 1 } }      // T.prizes: a bonus piece that can be made again within this time (seconds) need not stay. Seeds always do"),
])
print('p59a ok')
