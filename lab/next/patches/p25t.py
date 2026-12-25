# p25t.py <js dir with p25s>: herbs come from Farming without end (not planned), so what falls of them on the side never asks for a place in the bank
import sys
D=sys.argv[1]
s=open(D+'/core.js').read(); x="    this.crop = Uint8Array.from("; assert s.count(x)==1
s=s.replace(x,"    this.leaf = Uint8Array.from(T.items, id => /_Herb$/.test(id) ? 1 : 0)      // herbs: Farming brings them without end, so nobody has to keep the ones that fall on the side (planner.js: stays)\n"+x)
open(D+'/core.js','w').write(s)
s=open(D+'/planner.js').read(); x="const n = this.enough[i]; if (!(h > 1e-9) || !(n > 0)) return false; if (this.prize[i]) return true;"; assert s.count(x)==1
s=s.replace(x,"const n = this.enough[i]; if (!(h > 1e-9) || !(n > 0) || this.leaf[i]) return false; if (this.prize[i]) return true;")
open(D+'/planner.js','w').write(s)
