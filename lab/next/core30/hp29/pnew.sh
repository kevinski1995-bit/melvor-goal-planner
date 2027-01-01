# pnew.sh <status dir> : counts of files per command
ls /tmp/lg34 | sed 's/check-lg34-\([0-9]*\)-.*/\1/' | sort -n | uniq -c | tail -n 8 | awk '{printf "%s:%s ",$2,$1}'; echo
