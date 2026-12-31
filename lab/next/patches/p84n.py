# p84n: Denkfehler 48 (31.12.): six Barrentoe crops whose seeds came at 587 h of a plan took six of the nine plots, and the 587 h before them were lost for what is asked for later: a plot was remembered only by when it is empty again (all99 cut at 554 h: 36'000 Pigtayle Herbs short at the end, 73 h with the Merchant).
# A plot that waited for its seeds leaves a gap (fm.g: [from, to, from, to, ..], over two hours), and whatever is asked for later grows in the gaps first
import sys
D = sys.argv[1]
def rd(f): return open(D + '/' + f).read()
def wr(f, s): open(D + '/' + f, 'w').write(s)
s = rd('core.js')
def r(x, y, n=1):
    global s
    assert s.count(x) == n, (s.count(x), x[:90]); s = s.replace(x, y)
r("hi = 0      // plot by plot. k: harvests planted, r: of them ripe, e: seeds since then, now: when the next one is planted", "hi = 0, G = m.g, left = [], gap = (p, q) => { if (q - p > 7200) left.push(p, q) }; if (G) for (let e = 0; e < G.length; e += 2) x.push(G[e])      // plot by plot. k: harvests planted, r: of them ripe, e: seeds since then, now: when the next one is planted. The gaps come behind the plots, each like one that has to be empty by its end")
r("let n = 0; for (let j = 1; j < N; j++) if (x[j] < x[n]) n = j; if (x[n] > now) now = x[n]; if (z.S.length", "let n = 0; for (let j = 1; j < x.length; j++) if (x[j] < x[n]) n = j; if (x[n] > now) now = x[n]; if (z.S.length")
r("const y = now + z.S[n0 + k]; if (!(y <= top)) break; x[n] = y;", "const y = now + z.S[n0 + k]; if (n >= N && y > G[2 * (n - N) + 1]) { gap(x[n], G[2 * (n - N) + 1]); x[n] = Infinity; continue } if (!(y <= top)) break; gap(x[n], now); x[n] = y;")
r("    } if (!k) return st.items[i] > h + 1e-9\n", "    } if (!k) return st.items[i] > h + 1e-9; for (let n = N; n < x.length; n++) if (x[n] < Infinity) gap(x[n], G[2 * (n - N) + 1]); while (left.length > 48) { let j = 0; for (let e = 2; e < left.length; e += 2) if (left[e + 1] - left[e] < left[j + 1] - left[j]) j = e; left.splice(j, 2) } x.length = N\n")
r("st.fm = { f: x.sort((p, q) => p - q), n: n1, s: s1, d: m.d, o: [m.o, i, got, k, lo, hi, t] };", "st.fm = { f: x.sort((p, q) => p - q), g: left.length ? left : undefined, n: n1, s: s1, d: m.d, o: [m.o, i, got, k, lo, hi, t] };")
r("st.fm: f = when each plot is empty again, n = harvests of each herb so far,", "st.fm: f = when each plot is empty again, g = the gaps before that, where a plot waited for seeds, n = harvests of each herb so far,")
wr('core.js', s)
