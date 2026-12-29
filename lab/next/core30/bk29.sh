#!/bin/bash
# bk29.sh "<message>": copies the unfinished work for 0.5.29 (patches after js60w, template, tools, lists, doc) to gpd/lab/next/core29 and runs the backup
D=/home/user/gpd/lab/next/core29; mkdir -p $D; cd /tmp/m17
for f in p60o.py p60p.py p60q.py p61a.py p61b.py p61c.py p61d.py p61e.py p61f.py pmc135.py renew4.js renew5.js renew6.js gild8.js mend8.js refit9.js herbscan.js herbend.js hpool.js lag.js pieces.js stepsof.js gemgoals.js dbgbrew.js rn6sum.py rn6chk.js take4.py mkmend.py mkrn7.py mkrn9.py mkrn10.py mkrn11.py mklg25.py mklg26.py mklg27.py genes_of.js c7.js trick.js trick2.js one.js x_rank.js x_lp.js lpgp.py x_qp.js x_div.js x_gploss.js x_swap.js x_steps.js x_quick.js x_sum.js x_tab.js x_tab2.js x_gl.js x_seedcheck.js scan_gp.py scan_gl.js scan_brew.py rel29b.sh relcommit3.sh bk29.sh fpipe.sh mkfirsts57.py lgsum.py mon3.sh setflags.sh t164.sh stg.sh mk3.sh lint.sh dup.py over.py doc_0529b.md brew63.txt flags_rn10.json lg27.q rn10.q rn11.q; do [ -f $f ] && cp $f $D/; done
gzip -9 -f $D/*.q 2>/dev/null
bash /tmp/bk/backup.sh "$1"; git -C /home/user/gpd checkout -q -- js/flags.json; git -C /home/user/gpd status --short | head -5
