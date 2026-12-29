#!/bin/bash
# stages.sh: what each of the 18 machines is doing (runs/status/<n>.json of its branch): stage, load, time (UTC). Needs the branches fetched by mon.sh
cd /tmp/mon; B="cloud-w0 cloud-w2 cloud-w4 cloud-w5 cloud-w6 cloud-w8 cloud-w9"; for x in l3877d wtd3yy 53uwkv 78kqig u9xjep 1ywxpn h1beza l82com 7dihgg paw9ho eh4558; do B="$B claude/project-thread-$x"; done
: > /tmp/m17/.stg; for b in $B; do git ls-tree -r origin/$b runs/status/ | awk -v b=$b '$4 ~ /status\/[0-9]+\.json$/ {print b, $3, $4}'; done > /tmp/m17/.stg
awk '{print $2}' /tmp/m17/.stg | sort -u > /tmp/m17/.stgw; git cat-file --batch-all-objects --batch-check='%(objectname)' 2>/dev/null | sort > /tmp/m17/.stgh; comm -23 /tmp/m17/.stgw /tmp/m17/.stgh > /tmp/m17/.stgm
[ -s /tmp/m17/.stgm ] && timeout 60 git -c fetch.negotiationAlgorithm=noop fetch -q origin --no-tags --no-write-fetch-head --recurse-submodules=no --filter=blob:none --stdin < /tmp/m17/.stgm
declare -A N=([cloud-w0]=0 [l3877d]=1 [cloud-w2]=2 [wtd3yy]=3 [cloud-w4]=4 [cloud-w5]=5 [cloud-w6]=6 [53uwkv]=7 [cloud-w8]=8 [cloud-w9]=9 [78kqig]=10 [u9xjep]=11 [1ywxpn]=12 [h1beza]=13 [l82com]=28 [7dihgg]=30 [paw9ho]=34 [eh4558]=42)
while read b h f; do n=$(basename $f .json); s=${b##*-thread-}; [ "${N[$s]}" = "$n" ] && echo "$n $s $(git cat-file blob $h | tr -d '\n ' | cut -c1-110)"; done < /tmp/m17/.stg | sort -n
