# mk700.sh <dist> <firsts>: js91b + pmc224
cd /tmp/m17; A268=a268k PLANS=pl80 FIRSTS=$2 PATCH=/tmp/m17/pmc224.py timeout 170 bash mkdistk.sh /tmp/m17/js91b /tmp/m17/$1
