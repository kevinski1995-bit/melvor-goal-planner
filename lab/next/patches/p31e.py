# p31e.py <js folder>: for a plan of over 1000 h the first attempt of refit always takes one and a half times the loot limit of the game, also where the stored plan was made with a higher one (all99m: 90 min): in a running game the higher one costs 21 h of collecting again and saves 5 to 7 h. The higher limits are tried afterwards as before
import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
r("attempt(free && this.span_ > 3.6e6 ? Math.max(own, 1.5 * base) : own, rough, 4)","attempt(free && this.span_ > 3.6e6 ? 1.5 * base : own, rough, 4)")
open(f,'w').write(s)
