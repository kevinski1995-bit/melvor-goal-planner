# mk686.sh <dist> <firsts>: js149 + pmc218
cd /tmp/m17; A268=a268k PLANS=pl80 FIRSTS=$2 PATCH=/tmp/m17/pmc218.py timeout 170 bash mkdistk.sh /tmp/m17/js149 /tmp/m17/$1
