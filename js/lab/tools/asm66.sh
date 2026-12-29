#!/bin/bash
# asm66.sh: pl66 = pl65 + the shorter plans of rn8 (not for the goals whose plan breaks the rule of p61f) + the new plans of rn10 and of the mending for those; np66 = all plans that differ from the last release
cd /tmp/m17; rm -rf pl66 np66; cp -r pl65 pl66; cp -r np65 np66
cat ev/look65_*.txt ev/look66_*.txt | awk '/^MEND/ {print $2, $4, "x"}' | sort -u -k1,1 > /tmp/flag66.txt; wc -l < /tmp/flag66.txt
python3 - <<'P'
import glob,re
flag={l.split()[0] for l in open('/tmp/flag66.txt')}; n=0
with open('/tmp/rn8_ok.txt','w') as o:
    for f in glob.glob('/tmp/lg23/check-lg23-7-*.txt'):
        for l in open(f,errors='replace'):
            m=re.search(r'PLAN (\S+) (\S+)_(\d+) (\S+)\s*$',l)
            if m and m[2] not in flag: o.write(l if l.endswith('\n') else l+'\n'); n+=1
print('rn8 plans',n)
P
echo "== rn8"; python3 take4.py pl66 np66 /dev/null /tmp/rn8_ok.txt | tail -2 | cut -c1-300
echo "== rn10"; python3 take4.py pl66 np66 /tmp/flag66.txt "/tmp/lg23/check-lg23-8-*.txt" "/tmp/mnl_*.txt" | cut -c1-700
ls pl66 | wc -l; ls np66 | wc -l
