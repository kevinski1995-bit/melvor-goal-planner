# p37o: what is done for every new best plan (vend, the fights) gets little of the time when it brings less than the other kinds of work
import sys
D=sys.argv[1]; f=f'/tmp/m17/{D}/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
i=s.index("    const fights = () => {"); j=s.index("\n",i); old=s[i:j]; assert "0.33 : 0.1" in old, old[:300]
s=s[:i]+"""    const thrives = (m, lo, hi) => { const c = S.count[m]; if (!c) return true; let g = 0, t = 0; for (const n in S.count) if (n !== m) { t += S.count[n][1]; g += S.count[n][2] } return c[1] < S.all * (c[2] / Math.max(0.1, c[1]) > g / Math.max(0.1, t) ? hi : lo) }      // is it still m's turn? Its share of the time: hi while it gains more per second than all the others, else lo"""+s[j:]
rep("S.pray !== best && fights() < S.all","S.pray !== best && thrives('zeal', 0.1, 0.33)")
rep("(S.count.vend || [0, 0])[1] < 0.2 * S.all","thrives('vend', 0.06, 0.2)")
open(f,'w').write(s); print('p37o ok')
