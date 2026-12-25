import sys
f=sys.argv[1]+'/search.js'; s=open(f).read()
def rep(a,b,n=1):
    global s; c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)
rep("which blocks for money before block k earn q GP less without leaving a purchase in between short, the ones that cost most for it first: [seconds saved, GP, change]",
    "which blocks for money before block k earn q GP less without leaving a purchase in between short: the few where that saves most, many small ones would change too much else: [seconds saved, GP, change]")
rep("const l = [], F1 = F.slice(0, k + 1); let t = 0, sum = 0; for (const [m, v, d, c] of M.filter(z => z[0] < k && z[3] > 0).sort((a, b) => b[3] / b[1] - a[3] / a[1])) { if (!(q - sum > 1e5)) break; let y",
    "const l = [], F1 = F.slice(0, k + 1), gain = z => z[3] * Math.min(1, q / z[1]); let t = 0, sum = 0; for (const [m, v, d, c] of M.filter(z => z[0] < k && gain(z) > 0.5 * sure).sort((a, b) => gain(b) - gain(a))) { if (!(q - sum > 0.05 * q) || l.length > 2) break; let y")
open(f,'w').write(s)
