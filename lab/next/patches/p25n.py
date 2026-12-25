# p25n.py <js dir with p25m>: a few minutes' worth that is missing is made right before it is used, not in a block hundreds of hours earlier: that would change everything in between
import sys
D=sys.argv[1]
def edit(f,l):
    s=open(D+'/'+f).read()
    for a,b,n in l:
        assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(D+'/'+f,'w').write(s)
edit('planner.js',[
("if (this.same_ > 6 || this.leak_ ? p === k - 1 :","if (this.same_ > 6 || this.leak_ || this.close && p < k - 2 && pl.snap[k][0] - pl.snap[p + 1][0] > 3600 + 0.05 * pl.snap[k][0] && this.now(st, i, amt) < 3600 ? p === k - 1 :",1),
])
