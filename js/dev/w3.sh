g=$1; r=${2:-1.6}; f=/tmp/w3_$g.json; t=$(date +%s); timeout 900 node --max-old-space-size=3500 /home/user/gpd/js/window.js $g $f $r || exit; t1=$(date +%s); python3 - $g $f <<'P'
import sys,json; sys.path.insert(0,'/home/user/gpd/engine'); import window as W
d=W.load(sys.argv[2]); u=json.load(open('/home/user/gpn/runs/plans/%s.json'%sys.argv[1]))['seconds']; b,n=W.bound(d,8); print(sys.argv[1],'LP %.3f plan %.3f'%(b/3600,u/3600),'ABOVE' if b>u else '')
P
echo build $((t1-t)) s
