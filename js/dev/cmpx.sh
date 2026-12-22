g=$1; r=$2; cd /tmp
for v in gpd/js js_x; do d=/home/user/$v; [ $v = js_x ] && d=/tmp/js_x; f=/tmp/cx_${v//\//_}_$g.json; t=$(date +%s); (timeout 600 node --max-old-space-size=3500 $d/window.js $g $f $r >/dev/null || exit; python3 - $g $f $v $t <<'P'
import sys,json,time; sys.path.insert(0,'/home/user/gpd/engine'); import window as W
d=W.load(sys.argv[2]); u=json.load(open('/home/user/gpn/runs/plans/%s.json'%sys.argv[1]))['seconds']; b,n=W.bound(d,0); print(sys.argv[1],sys.argv[3],'LP %.4f plan %.4f'%(b/3600,u/3600),d['nr'],d['nz'],'ABOVE' if b>u else '','%.0f s'%(time.time()-int(sys.argv[4])),flush=True)
P
) & done; wait
