#!/bin/bash
# (30.12. evening: with js69a to js69f) bk31.sh "<message>": copies the unfinished work for the version after 0.5.29 (tablets: patches after js61h, tools, lists, notes, better plans) to gpd/lab/next/core30 and runs the backup
D=/home/user/gpd/lab/next/core30; mkdir -p $D; cd /tmp/m17
for f in p60o.py p62b.py p62c.py p62d.py p62e.py p62f.py asm66.sh rankin.js rel29b.sh doc_0529b.md mkrn11.py mkrn12.py mklg28.py rn12.q lg28.q flags_lg28.json take4.py lgsum.py xp2.js bk29.sh bk30.sh NOTES30.md \
  x_cat.js x_bob.js x_bobnet.js x_long.js x_one7.js x_put.js x_mix.js lpmix.py lpmix2.py x_joint.js x_funds.js x_harn.js x_endow.js x_endow2.js x_endow3.js x_lv.js x_build.js x_polish.js x_both.js x_show.js x_auto.js x_auto2.js x_lpx.js lpx.py x_reqs.js x_recipes.js x_ring.js x_ring2.js x_m1.js x_m1b.js x_m1c.js x_cleft.js x_med.js x_id.js x_prem.js x_src8.js x_src9.js \
  p63a.py p66a.py p66b.py p66c.py p66x.py p67a.py p67b.py p67c.py p67d.py p67e.py p68a.py p68b.py pmc136.py pmc137.py mkdisti.sh mklg29.py mklg30.py mkrn13.py mkrn14.py gild9.js rebase.js mk29.js show.js hides.txt lg29.q lg30.q rn13.q rn14.q psum.js pr2.sh sv1.js t164.sh flags_lg29.json flags_lg29b.json flags_lg30.json \
  p69a.py p69b.py p69c.py p66y.py pmc138.py pmc139.py mk.sh mkrn15.py mklg31.py lg31.q rn14_1.q rn14_2.q flags_rn14.json flags_rn14b.json flags_lg31.json notes.py cprof.py mkkeep.js logic.js mon3.sh setflags.sh fpipe.sh bk31.sh \
  x_*.js; do [ -f $f ] && cp $f $D/; done
cp /tmp/killx.py $D/ 2>/dev/null; gzip -9 -f $D/*.q 2>/dev/null
tar czf $D/np67.tgz np67 2>/dev/null; mkdir -p $D/k30; cp k30/run.js k30/kko.json k30/c_*.json $D/k30/ 2>/dev/null; cp k29/plan.js $D/k30/plan29.js 2>/dev/null; for s in 101 104; do [ -f /tmp/r219L_$s ] && gzip -9 -c /tmp/r219L_$s > $D/r219L_$s.gz; [ -f /tmp/r217_$s ] && gzip -9 -c /tmp/r217_$s > $D/r217_$s.gz; done
bash /tmp/bk/backup.sh "$1"; git -C /home/user/gpd checkout -q -- js/flags.json; git -C /home/user/gpd status --short | head -5
