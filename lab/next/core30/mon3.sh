#!/bin/bash
# mon3.sh <tag> <out dir>: the same as mon2.sh for all branches of machines there are (cloud-w*, claude/project-thread-*)
cd /tmp/mon; B=$(git ls-remote origin 'refs/heads/claude/project-thread-*' 'refs/heads/cloud-w*' | awk '{print $2}' | sed 's#refs/heads/##')
timeout 60 git fetch -q --depth 1 --no-tags --filter=blob:none origin $(for b in $B; do echo "+refs/heads/$b:refs/remotes/origin/$b"; done) || exit 1
mkdir -p $2; : > $2/.list; for b in $B; do git ls-tree -r origin/$b runs/status/ | grep "check-$1-" | awk '{print $3, $4}' >> $2/.list; echo "$b $(git log -1 --format=%cd --date=format:%H:%M origin/$b) $(git ls-tree -r --name-only origin/$b runs/status/ | grep "check-$1-" | sed 's/.*check-[a-z0-9]*-//' | cut -d- -f1 | sort | uniq -c | awk '{printf "%s:%s ", $2, $1}')"; done > $2/.machines
sort -u $2/.list -o $2/.list; cut -d' ' -f1 $2/.list | sort -u > $2/.want; git cat-file --batch-all-objects --batch-check='%(objectname)' 2>/dev/null | sort > $2/.have; comm -23 $2/.want $2/.have > $2/.miss
[ -s $2/.miss ] && timeout 60 git -c fetch.negotiationAlgorithm=noop fetch -q origin --no-tags --no-write-fetch-head --recurse-submodules=no --filter=blob:none --stdin < $2/.miss
python3 - $2 <<'P'
import subprocess,os,sys
d=sys.argv[1]; got={}
try: got=dict(l.split() for l in open(d+'/.got'))
except Exception: pass
want=[l.split() for l in open(d+'/.list')]; new=[(h,os.path.basename(f)) for h,f in want if got.get(os.path.basename(f))!=h or not os.path.exists(d+'/'+os.path.basename(f))]
if new:
    p=subprocess.Popen(['git','cat-file','--batch'],stdin=subprocess.PIPE,stdout=subprocess.PIPE)
    for h,f in new:
        p.stdin.write((h+'\n').encode()); p.stdin.flush(); q=p.stdout.readline().split()
        if len(q)<3: continue
        b=p.stdout.read(int(q[2])); p.stdout.read(1); open(d+'/'+f,'wb').write(b); got[f]=h
    p.stdin.close(); p.wait()
open(d+'/.got','w').write(''.join(f'{f} {h}\n' for f,h in got.items()))
P
awk '{print $1, $2, $3, $4, $5, $6, $7}' $2/.machines | sed 's#claude/project-thread-##' | paste - - - -; ls $2 | awk -F- '{c[$3]++} END{for (i in c) printf "cmd%s:%d ", i, c[i]; print ""}'
