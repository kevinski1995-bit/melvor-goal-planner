# mk703.sh <dist> <firsts> <pmc file> [js]: js91b (or another) + a template patch
cd /tmp/m17; A268=a268k PLANS=pl80 FIRSTS=$2 PATCH=/tmp/m17/$3 timeout 170 bash mkdistk.sh /tmp/m17/${4:-js91b} /tmp/m17/$1
