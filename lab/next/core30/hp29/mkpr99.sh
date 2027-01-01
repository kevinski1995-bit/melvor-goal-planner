#!/bin/bash
# the best plans on the way (ends of the pairs) as second starts for the stored plans of the single skills at 99
cd /tmp/m17; while read -r s n f; do [ -f /tmp/m17/pr99/${n}99.json ] && continue; SKILL=melvorD:$s NAME=$n LEVELS=99 OUT=/tmp/m17/pr99 BASE=/tmp/m17/pl78 RES=1.4 PLAYB=/tmp/hp29/pr/$f.json PLAYX=/tmp/m17/playx204.js timeout 100 node -r ./cpuclock.js --max-old-space-size=1600 logic_pb.js /tmp/m17/dist_631/ /tmp/m17/js90b/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep "^CUT\|^NO\|rror" | cut -c1-200; done <<L
Magic magic r58_302
Hitpoints hp r211_302
Smithing smith r44_302
Prayer pray r163_302
Ranged range r34_302
Slayer slay r116_302
Defence def r190_302
Attack att r188_302
Strength str r96_302
Thieving thiev r79_302
Cooking cook r39_302
L
