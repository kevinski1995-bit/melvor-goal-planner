cd /tmp/m17
while pgrep -f "hp29/fr.sh dist_654 pair99" > /dev/null; do sleep 1; done
NP=4 bash /tmp/hp29/fr.sh dist_654 pair99 40 /tmp/hp29/fr654b "17:301 85:301 207:301 184:301 23:302 48:302 63:302 96:302 123:302 146:302 158:302 189:302"
NP=4 bash /tmp/hp29/fr.sh dist_654 one99 30 /tmp/hp29/fr654b "13:302 14:302 15:302 16:302 17:302 18:302 19:302 7:302"
NP=4 bash /tmp/hp29/fr.sh dist_654 few2 40 /tmp/hp29/fr654b "12:301 15:301 31:301 4:301"
echo done
