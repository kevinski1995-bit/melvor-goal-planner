#!/bin/bash
# bk30.sh "<message>": copies the unfinished work for the version after 0.5.29 (tablets: patches after js61h, tools, lists, notes, better plans) to gpd/lab/next/core30 and runs the backup
D=/home/user/gpd/lab/next/core30; mkdir -p $D; cd /tmp/m17
for f in p60o.py p62b.py p62c.py p62d.py p62e.py p62f.py asm66.sh rankin.js rel29b.sh doc_0529b.md mkrn11.py mkrn12.py mklg28.py rn12.q lg28.q flags_lg28.json take4.py lgsum.py xp2.js bk29.sh bk30.sh NOTES30.md \
  x_cat.js x_bob.js x_bobnet.js x_long.js x_one7.js x_put.js x_mix.js lpmix.py lpmix2.py x_joint.js x_funds.js x_harn.js x_endow.js x_endow2.js x_endow3.js x_lv.js x_build.js x_polish.js x_both.js x_show.js x_auto.js x_auto2.js x_lpx.js lpx.py x_reqs.js x_recipes.js x_ring.js x_ring2.js x_m1.js x_m1b.js x_m1c.js x_cleft.js x_med.js x_id.js x_prem.js x_src8.js x_src9.js; do [ -f $f ] && cp $f $D/; done
gzip -9 -f $D/*.q 2>/dev/null
tar czf $D/np67.tgz np67 2>/dev/null; for s in 101 104; do [ -f /tmp/r219L_$s ] && gzip -9 -c /tmp/r219L_$s > $D/r219L_$s.gz; [ -f /tmp/r217_$s ] && gzip -9 -c /tmp/r217_$s > $D/r217_$s.gz; done
bash /tmp/bk/backup.sh "$1"; git -C /home/user/gpd checkout -q -- js/flags.json; git -C /home/user/gpd status --short | head -5
