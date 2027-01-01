#!/usr/bin/env python3
"""mkcmp98.py <dist no> <js no>: the checks of the final core of mod 0.5.43 (js89t, Denkfehler 116 to 119, the older stored plans as second candidates): ORDER (cmp98o.q, tag new<dist>): the 58 lists of cmp97o.q with its four seeds (the released core has them from cmds 29 and 37); CUTG98 (cmp98.q): the cuts with another seed; HOP98 (cmp98h.q): the games with eight other seeds"""
import sys,re
D,J=sys.argv[1:3]; R=lambda f:[l for l in open('/tmp/m17/'+f).read().split('\n') if l]
def put(f,L): open('/tmp/m17/'+f,'w').write('\n'.join(L)+'\n'); print(f,len(L),L[0][:230])
o=[l.replace('dist_612',f'dist_{D}').replace('js89p',f'js{J}').replace('new612',f'new{D}') for l in R('cmp97o.q')]; assert all(f'new{D}' in l and '612' not in l for l in o); put('cmp98o.q',o)
c=[l.replace('CUTG97','CUTG98').replace('_133 612',f'_134 {D}').replace('dist_612',f'dist_{D}').replace('js89p',f'js{J}').replace(' 133 30 16',' 134 30 16') for l in R('cmp97.q')]; assert all(f'_134 {D}' in l and ' 134 30 16' in l and '612' not in l for l in c); put('cmp98.q',c)
h=[]
for l in R('cmp97h.q'):
    m=re.match(r'(.*echo HOP)97 (\S+ \d+) (\d+) 612(;.* )(\d+)( 2>&1.*)$',l); assert m and m[3]==m[5],l[:120]; s=int(m[3])+8
    h.append((m[1]+f'98 {m[2]} {s} {D}'+m[4]+str(s)+m[6]).replace('dist_612',f'dist_{D}').replace('js89p',f'js{J}'))
assert all('612' not in l for l in h); put('cmp98h.q',h)
