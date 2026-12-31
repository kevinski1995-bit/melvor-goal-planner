"""p83w (on js83z; p83v = the gear of the last round of the event for all rounds is no good: 6.1 instead of 2.3 h for the event): looks at the parts of an event take half the short length, since their errors cancel out;
upfront: superfluous steps of a plan of thousands are looked for later, not before it is shown (5 of 12 s, never found anything)"""
import sys
D=sys.argv[1].rstrip('/')+'/'; p=D+'core.js'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("this.trial ? 1.5e4 : this.rough || this.brief ? 3e4 : 1.2e5)","this.trial ? this.brief ? 7.5e3 : 1.5e4 : this.rough || this.brief ? 3e4 : 1.2e5)")
open(p,'w').write(s); print('ok core')
p=D+'search.js'; s=open(p).read()
rep("q = r.genes.length > 300 ? this.excess(r, 0.2 * secs) : this.forgo(r, 0.2 * secs, () => {}).p","q = r.genes.length > 700 ? r : r.genes.length > 300 ? this.excess(r, 0.2 * secs) : this.forgo(r, 0.2 * secs, () => {}).p")
open(p,'w').write(s); print('ok search')
