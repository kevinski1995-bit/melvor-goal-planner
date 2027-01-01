# sets2.sh <files below /tmp/hp29/setp> : with and without the extra set, both polished for POL seconds
cd /tmp/m17; for n in $1; do NAME=$n RES=${RES:-1.4} POL=${POL:-15} PLAYX=/tmp/m17/playx222.js PLAYB=/tmp/hp29/setp/$n.json timeout 200 node -r ./cpuclock.js --max-old-space-size=1800 logic_pb.js /tmp/m17/dist_657/ /tmp/m17/js90o/ 0/1 2000 5 5 1 1 2>&1 | grep "^.*SET\|no {" | cut -c1-260; done
