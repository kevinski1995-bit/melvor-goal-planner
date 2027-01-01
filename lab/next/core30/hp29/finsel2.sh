#!/bin/bash
# finsel2.sh <out firsts>: step 2: choose (mksel), notes, polished mixtures for other things, the table
cd /tmp/m17; MIN=${MIN:-0.03} MOST=150 python3 /tmp/hp29/mksel.py lab/firsts80s.json /tmp/hp29/cand_all.list > /tmp/hp29/sel_f.txt 2>&1
python3 -c "
import json,re
S=json.load(open('/tmp/hp29/sel.json')); L=[(f,'/tmp/hp29/nt/%s.json'%n) for n,f in S if not re.match(r'e\d+\$',n)]; open('/tmp/hp29/nt_f.list','w').write(''.join('%s %s\n'%x for x in L)); print(len(S),'chosen,',len(L),'new')"
python3 /tmp/hp29/mkrest.py list lab/firsts80s.json /tmp/hp29/nt_r.list | cut -c1-60; cat /tmp/hp29/nt_f.list /tmp/hp29/nt_r.list > /tmp/hp29/nt_all.list; for p in 0 1 2 3; do bash /tmp/hp29/notes_dir.sh $p 4 /tmp/hp29/nt_all.list /tmp/hp29/nt_f > /dev/null 2>&1 < /dev/null & done; wait
python3 /tmp/hp29/mkrest.py put lab/firsts80s.json /tmp/hp29/base80t.json; python3 /tmp/hp29/mkf.py /tmp/hp29/base80t.json /tmp/hp29/sel.json /tmp/hp29/cand_all.list /tmp/hp29/at /tmp/hp29/nt $1; echo finished
