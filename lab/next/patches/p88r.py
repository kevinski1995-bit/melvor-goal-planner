# 113: a step that is dressed to use up less brings less on the side: a piece of equipment that it finds by chance (Ancient Ring of Skills) would come later or not at all, and every later step would be slower without it
import sys
d=sys.argv[1]; f=d+'/planner.js'; s=open(f).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
sub("pl.spaces_ = pl.purses_ = undefined; return pl }","pl.spaces_ = pl.purses_ = pl.wants_ = undefined; return pl }")
sub("lost = (side.length ? this.sideloss(pl, { k, side }, st) : 0) + l * (v0 / v - 1); if (!(lost < 0.8 * this.fairly(pl, st, i, Math.min(amt, less * l)))) return null\n",
"""lost = (side.length ? this.sideloss(pl, { k, side }, st) : 0) + l * (v0 / v - 1), price = this.fairly(pl, st, i, Math.min(amt, less * l)); if (!(lost < 0.8 * price)) return null
    let late = 0; for (let n = 0; n < r0.n; n++) { const j = r0.it[n], q = r0.iq[n]; if (!(q > 0) || !(this.gearItem[j] || this.eqItem[j]) || !(st.items[j] < 1 - 1e-9)) continue; const e = st.items[j] + q * l, f = st.items[j] + this.item(r, j) * l * v0 / v; if (e > f + 0.01) late += this.wanting(pl, k, j, e >= 1 - 1e-9 && f < 1 - 1e-9 ? Infinity : e < 1 ? l * (e - f) / (e - st.items[j]) : 0) }      // (a find that later steps wear)
    if (late > 0 && !(lost + late < 0.8 * price)) return null
""")
sub("  /* What y of the result u takes in way z (from src) at the state st: by the rates of that moment","""  /* Seconds that the blocks of the plan of origin after block k take longer when a piece of equipment n that they wear comes t seconds later (Infinity: not at all). Fights are left out */
  wanting(pl, k, n, t) {
    const B = pl.from, S = B && B.snap, N = B ? B.genes.length : 0; if (!B || !(S.length > N)) return 0; let F = (B.wants_ ||= new Map()).get(n); if (!F) {
      B.wants_.set(n, F = new Float64Array(N + 1)); const old = this.garb; for (let j = N - 1; j >= 0; j--) { F[j] = F[j + 1]; const x = B.genes[j], s = S[j][1], h = S[j + 1][0] - S[j][0], was = s.items[n]; if (x.k !== 'do' || x.a === 'AGI' || !(h > 300) || !(was >= 1 - 1e-9)) continue
        const a = this.tier(s, x.a), c = x.c || 0; if (!a || a.kind === 'combat' || a.kind === 'course' || !a.gear || !a.gear.some(y => y[0] === n)) continue; const rate = () => { const r = this.rec(s, a, c, this.gearFor(s, a, c, x.u)); return r && typeof r !== 'string' ? this.worth(a, r, x.u) : 0 }; this.garb = x.w || 0
        try { const v = rate(); s.items[n] = 0; const v0 = rate(); if (v > 0 && v0 > 0 && v > v0) F[j] += h * (v / v0 - 1) } finally { s.items[n] = was; this.garb = old } } }
    if (!(F[0] > 0)) return 0; const at = B.at ||= new Map(B.genes.map((z, j) => [z, j])); let j = N; for (let m = k + 1; m < pl.genes.length; m++) { const a = at.get(pl.genes[m]); if (a !== undefined) { j = a; break } } return j < N ? F[j] * Math.min(1, t / Math.max(1, S[N][0] - S[j][0])) : 0
  }
  /* What y of the result u takes in way z (from src) at the state st: by the rates of that moment""")
open(f,'w').write(s)
