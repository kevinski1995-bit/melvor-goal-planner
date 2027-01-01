s=open('/tmp/m17/bk50.sh').read().split('\n')
i=[k for k,l in enumerate(s) if 'bash /tmp/bk/backup.sh "$1"' in l][0]
new='''# (52) Denkfehler 82 to 99 (p87h to p88d): fights (equipment, food, arrows, stun), wishes of the fights (attune), what the core remembers; the tools that find where a mended plan gets longer, the mixtures of cmd 26 and 28, lists p38a, mxl, mxl2, cmp93
for f in p88*.py doc_0543.md rel43.sh bk51.sh blkall.js no4.js no5.js mend0.js mend5.js lost1.js act2.js act3.js seg.js seg2.js stock.js wishpass.js wish1.js wishall.js attall.js mixrep.sh mixwish.sh mixpol.sh cutonly.sh mkp38.py mkmxl.py mxtake2.py best2.py mkr10.py polish38.js take36.py idle.js playx168.js playx169.js playx17*.js mkcmp93.py flags_p38.json flags_p39.json; do [ -f $f ] && cp $f $D/; done; for f in p38a.q mxl.q mxl2.q p39a.q cmp93.q cmp93h.q cmp93o.q; do [ -f $f ] && gzip -9 -c $f > $D/$f.gz; done
[ -f lab/firsts78b.json ] && gzip -9 -c lab/firsts78b.json > $D/firsts_78b.json.gz; [ -d np7677 ] && tar czf $D/np7677.tgz np7677 2>/dev/null; [ -d mixf ] && tar czf $D/mixf.tgz mixf 2>/dev/null'''
s[i:i]=new.split('\n'); open('/tmp/m17/bk51.sh','w').write('\n'.join(s))
