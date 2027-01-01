#!/usr/bin/env python3
"""p87o.py <js/>: Denkfehler 86, third part: a fight without a wish (variant without #fast, #safe, #kills) is there for items, coins and Slayer as often as for experience. Since p87m the gear was chosen by experience alone, and reflected damage (Gold Sapphire Ring, Mirror Shield) brings none: fights for items became up to twice as long.
Now such a fight weighs kills and experience alike (the mean of their logarithms); #fast stays experience alone, #kills kills alone."""
import sys
J=sys.argv[1]
def rep(f,a,b,n=1):
    s=open(J+'/'+f).read(); assert s.count(a)==n,(f,s.count(a),a[:80]); open(J+'/'+f,'w').write(s.replace(a,b))
rep('arms.js',"return Math.log(K.kill ? K.hp / t : K.hp / t * (1 + f[XP] / 100) * share)","const e = K.kill ? 1 : (1 + f[XP] / 100) * share; return Math.log(K.hp / t * (K.both ? Math.sqrt(Math.max(1e-9, e)) : e))")
rep('arms.js',"kill: lam === 3,","kill: lam === 3, both: lam !== 1 && lam !== 3,")
rep('arms.js',"/* logarithm of the experience per second (K.kill: of the kills), with the time for food */","/* logarithm of the experience per second (K.kill: of the kills, K.both: the mean of the two), with the time for food */")
rep('core.js',"return Math.log(K.kill ? f.kps : f.xp + 1e-9)","return (K.both ? (Math.log(f.xp + 1e-9) + Math.log(f.kps)) / 2 : Math.log(K.kill ? f.kps : f.xp + 1e-9))")
print('p87o ok')
