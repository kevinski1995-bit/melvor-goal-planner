#!/bin/bash
# mkdbg2.sh <js name> <dbg folder>: a copy of a core that logs how the gear of a fight is chosen (with the blow of the short form)
cd /tmp/m17; cp -rl "$1" "$2" && rm -f "$2/arms.js" && python3 mkdbg.py "/tmp/m17/$1" "$2" 2>&1 | tail -n 1 | cut -c1-200
python3 - "$2" <<'PY'
import sys
p=sys.argv[1]+'/arms.js'; s=open(p).read(); a="console.log('     ask tank', tank,"; assert s.count(a)==1
s=s.replace(a,"console.log('     ask tank', tank, fine ? 'fine' : '', 'blow', (this.tell(o.tot, K), BLOW * K.thin).toFixed(4), 'dr', o.tot[DR],"); open(p,'w').write(s)
PY
