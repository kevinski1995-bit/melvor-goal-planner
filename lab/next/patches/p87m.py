"""p87m: Denkfehler 86: what the special attacks of a weapon or of a ring are worth was one number for every fight, worked out for a maximum hit of 300: with a Godsword the Sandstorm Ring looked 9 % better than none and makes the fight 20 % slower, and a sword that stuns half of the time
looked no better than one that hits harder against monsters that heal. Now it goes with the hits of this fight, with what a ring takes from the weapon's own special attacks, and with the turns a stunned monster loses. Reflected damage counts as what it is. lam 3: the equipment with the most kills"""
import sys, os
d = sys.argv[1]; f = d + '/arms.js'; s = open(f).read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
rep("'PF', 'PC', 'PK'], NF", "'PF', 'PC', 'PK', 'RF', 'RR', 'WS', 'RS'], NF")
rep("PF, PC, PK] = KEYS", "PF, PC, PK, RF, RR, WS, RS] = KEYS")
rep("LAM = [0.3, 0, 1.5], PAY = [1, 0, 3]", "LAM = [0.3, 0, 1.5, 0.3], PAY = [1, 0, 3, 1]")
rep("const SMALL = { reflect: 0.0002, ignore: 0.0002, reflectRoll: 0.004, ", "const SMALL = { ignore: 0.0002, ")
rep("case 'magicMinHit': break\n", "case 'magicMinHit': break; case 'reflect': f[RF] += x; break; case 'reflectRoll': f[RR] += x; break\n")
rep("if (e.spec && !K.fixed) f[SX] += Math.log(e.spx ??= this.specWorth(e.spec, f[SD])); } else if (e.spec && e.slot === 'Ring' && !K.fixed && this.specials([e], at)) f[SX] += Math.log(e.spx ??= this.specWorth(e.spec, 2600))",
    "if (e.spec && !K.fixed && this.span(e, 0, at)) f[WS] = e.i + 1 } else if (e.spec && e.slot === 'Ring' && !K.fixed && this.span(e, 1, at)) f[RS] = e.i + 1")
rep("""  /* logarithm of the experience per second, with the time for food */
  tell(f, K) {""", """  /* Special attacks of the weapon w and the ring r (their items + 1, 0 = none): factor on the damage per second of plain hits of lo..mh that land with chance hc every iv s, top = the own hitpoints. What the hits bring by themselves is counted with these numbers; what goes beyond that (stuns, combos, bleeding)
     is a factor that special() finds for a few kinds of fights. KEPT: share of its turns that the monster keeps, LIFE: what comes back of the damage in % */
  flair(w, r, K, hc, lo, mh, iv, top) {
    const C = this.flairs ||= new Map(), m = Math.max(2, Math.min(8, Math.round(K.miv / 600))), k = ((w * 4096 + r) * 16 + m) * 4 + (K.at === 'melee' ? 0 : K.at === 'ranged' ? 1 : 2); let z = C.get(k); if (z === undefined) C.set(k, z = this.flair_(w, r, K.at, m * 600)); if (!z) return 1
    const mid = (lo + mh) / 2, x = hc < 0.5 ? Math.max(0, (hc - 0.2) / 0.3) : 1 + (hc - 0.5) / 0.35, y = Math.max(0, Math.min(3, Math.log(mh / 200) / 0.9163)), i = Math.min(1, Math.floor(x)), j = Math.min(2, Math.floor(y)), u = Math.min(1, x - i), v = y - j, q = i * 4 + j, t = Math.max(0, Math.min(1, Math.log(K.hp / (hc * mid * Math.max(0.05, K.tri * (1 - K.res / 100))) / 4) / 1.7918))      // t: 4 to 24 turns
    const a = (1 - u) * (1 - v), b = (1 - u) * v, c = u * (1 - v), d = u * v, at = l => a * l[q] + b * l[q + 1] + c * l[q + 4] + d * l[q + 5]; KEPT = at(z.n); LIFE = z.life; return this.plainly(z, hc, mid, mh, iv, top, K.lm) * (at(z.e) * (1 - t) + at(z.e2) * t)
  },
  plainly(z, hc, mid, mh, iv, top, lm) { let d = z.p0 * hc * mid, t = iv; for (const x of z.l) { d += x.p * x.n * (x.cant ? 1 : hc) * (x.a * mid + x.b * mh + x.c + x.h * top + x.m * (lm + 1)); t += x.p * (x.n - 1) * x.d } return d / (hc * mid) * iv / t },
  flair_(w, r, at, miv) {
    const T = this.T, of = x => T.eq.find(e => e.i === x - 1), W = w ? of(w) : null, ws = this.specials([W, r ? of(r) : null].filter(Boolean), at); if (!ws) return null; const iv = W && W.stats.attackSpeed || 2600, z = { p0: Math.max(0, 1 - ws.reduce((t, x) => t + x.p, 0)), l: [], e: [], e2: [], n: [], f: [], life: 0 }
    for (const x of ws) { const o = { p: x.p, n: x.n, d: x.d, cant: x.cant, a: 0, b: 0, c: 0, h: 0, m: 0 }, amps = x.dmg.filter(y => y[0] === 'Normal'); if (amps.length > 1) o.a = amps.reduce((t, y) => t + y[1], 0) / 100 / x.n; else for (const [k, u, v] of x.dmg) if (k === 'Normal' || k === 'APoisonMax35') o.a += u / 100; else if (k === 'AFixed') o.c += u * NUM; else if (k === 'ACurrentHP') o.h += (u + v) / 400
      else if (k === 'AMaxHit') o.b += u / 100; else if (k === 'AMaxHitScaledByHP') o.b += u / 200; else if (k === 'AMagicScaling') o.m += u / 100 * NUM; else if (k === 'AFixedPlusMaxHit50') { o.c += u * NUM; o.b += 0.5 } z.l.push(o) }
    for (const hc of [0.2, 0.5, 0.85]) for (const [mh, own] of [[200, 500], [500, 700], [1250, 950], [3125, 990]]) { const eva = 5000, acc = hc < 0.5 ? 2 * hc * eva : eva / 2 / (1 - hc), p = this.plainly(z, hc, (1 + mh) / 2, mh, iv / 1000, own, 60)
      for (const n of [4, 24]) { const hp = n * hc * mh / 2, q = this.special(ws, { acc, mh, minh: 1, hc, iv, miv, fac: 1, hp: own, mhp: hp, eva, at, mag: 60 }), f = this.attacksMix(hp, [[hc, 1, mh]]) / q.turns * iv / q.iv; z.f.push(f); (n < 9 ? z.e : z.e2).push(f / p); if (n > 9) { z.n.push(q.enemy); z.life += q.life / 12 } } } return z
  },
  /* the same in short, for what is worse in everything: [least and greatest factor, least and greatest share of the turns, what comes back], null = nothing for this kind of attack */
  span(e, ring, at) { const k = (e.i + 1) * 4 + (at === 'melee' ? 0 : at === 'ranged' ? 1 : 2); let s = SPAN.get(k); if (s === undefined) { const z = this.flair_(ring ? 0 : e.i + 1, ring ? e.i + 1 : 0, at, 3000); SPAN.set(k, s = z && [Math.min(...z.f), Math.max(...z.f), Math.min(...z.n), Math.max(...z.n), z.life]); if (s) SPAN.set(-e.i - 1, s) } return s },
  /* logarithm of the experience per second (K.kill: of the kills), with the time for food */
  tell(f, K) {""")
rep("const iv = Math.max(250, (f[SD] || 4000)", "const top = NUM * (K.lh * (1 + f[MH] / 100) + f[MF]), iv = Math.max(250, (f[SD] || 4000)")
rep("* (1 + f[CR] / 200) * Math.exp(f[SX]), l1", "* (1 + f[CR] / 200) * Math.exp(f[SX]) * (f[WS] || f[RS] ? this.flair(f[WS], f[RS], K, hc, lo, mh, iv, top) : 1), kept = f[WS] || f[RS] ? KEPT : 1, life = f[WS] || f[RS] ? LIFE : 0, l1")
rep("const q = Math.log(1 + p / 100) / (K.turns * miv), y", "const q = Math.log(1 + p / 100) / (K.turns * miv) * kept, y")
rep("const mmh = K.mmh * Math.max(0, 1 - f[EH] / 100), top = NUM * (K.lh * (1 + f[MH] / 100) + f[MF]), hurt = (K.sure + (1 - K.sure) * h) *", "const mmh = K.mmh * Math.max(0, 1 - f[EH] / 100), hurt = kept * (K.sure + (1 - K.sure) * h) *")
rep("const y = (K.back / (miv + K.long) + K.life * hurt) / dps;", "const y = (K.back * kept / (miv + K.long) + K.life * hurt) / dps;")
rep("    const wait = Math.max(250, 3000 - f[WT]) / 1000, t = kill + wait,", "    let share = 1; if (f[RF] > 0 || f[RR] > 0) { const y = (f[RF] / 100 * mmh / 2 * (1 - red) + NUM * f[RR] / 2) * K.tri * (1 - res / 100) * (K.sure + (1 - K.sure) * h) * kept / (miv + K.long) / dps; share = 1 / (1 + y); kill *= share }      // reflected damage brings no experience\n    const wait = Math.max(250, 3000 - f[WT]) / 1000, t = kill + wait,")
rep("(hurt * kill - f[LS] / 100 * dps * kill) / t - regen)", "(hurt * kill - (f[LS] + life) / 100 * dps * kill) / t - regen)")
rep("    return Math.log(K.hp / t * (1 + f[XP] / 100)) -", "    return Math.log(K.kill ? K.hp / t : K.hp / t * (1 + f[XP] / 100) * share) -")
rep("if (big >= lim) lost += 5 + 3 * big / lim", "LOST = big >= lim ? 5 + 3 * big / lim : 0; lost += LOST")
rep("{ const s = this.tell(put(TRY, w.two ? f1 : f0, w.f), K), k = l.findIndex(z => z[1].e === w.e); if (k < 0) l.push([s, w]); else if (s > l[k][0]) l[k] = [s, w] } l.sort((x, y) => y[0] - x[0]);",
    "{ const s = this.tell(put(TRY, w.two ? f1 : f0, w.f), K), die = LOST, k = l.findIndex(z => z[1].e === w.e); if (k < 0) l.push([s, w, die]); else if (s + die > l[k][0] + l[k][2]) l[k] = [s, w, die] } l.sort((x, y) => y[0] - x[0]);")
rep("{ const q = climb(lock, null, [w], o); if (q) more.push(q) } }", """{ const q = climb(lock, null, [w], o); if (q) { this.tell(q.tot, K); q.die = LOST; more.push(q) } }
        // a better weapon with which the short form fears the worst: it is not that sure, and a little more damage reduction may be enough
        if (K.tank < 3) for (const [, w] of l.filter((z, n) => z[2] > 0 && z[0] + z[2] > o.v - 0.05).sort((x, y) => y[0] + y[2] - x[0] - x[2]).slice(0, 2)) for (const up of [0, 1]) { K.tank += up; const q = climb(lock, null, [w], o); K.tank -= up; if (!q || more.some(z => z.tot.every((x, n) => x === q.tot[n]))) continue; q.v = this.tell(q.tot, K); q.die = LOST; more.push(q) } }""")
rep("lam: LAM[lam], pay:", "lam: LAM[lam], kill: lam === 3, pay:")
rep("const better = (y, x, same) => { let eq = true; for (let i = 0; i < NF; i++) {", """let KEPT = 1, LIFE = 0, LOST = 0; const SPAN = new Map(), PLAIN = [1, 1, 1, 1, 0], spanOf = (w, r) => w ? SPAN.get(-w) : r ? SPAN.get(-r) : PLAIN
const better = (y, x, same) => { let eq = true; if (y[WS] !== x[WS] || y[RS] !== x[RS]) { const a = spanOf(y[WS], y[RS]), b = spanOf(x[WS], x[RS]); if (a[0] < b[1] || a[3] > b[2] || a[4] < b[4]) return false; eq = false } for (let i = 0; i < WS; i++) {""")
NEAR = os.environ.get('NEAR', '0.1,4,3').split(',')
rep("more.filter(o => o.v > more[0].v - 0.1).slice(0, 4)", "[...more.filter(o => o.v > more[0].v - %s).slice(0, %s), ...more.filter(o => o.die > 0 && o.v <= more[0].v - %s && o.v + o.die > more[0].v + (more[0].die || 0) - %s).slice(0, 4)]" % (NEAR[0], NEAR[1], NEAR[0], NEAR[0]))
rep("l.filter((z, n) => n < 3 || this.specials([z[1].e], at)) : l.slice(0, 3))", "l.filter((z, n) => n < 3 || this.specials([z[1].e], at)) : l.slice(0, %s))" % NEAR[2])
rep("foeOf(a, lv, sid, sp, tank, lam, task, pr = []) {", "foeOf(a, lv, sid, sp, tank, lam, task, pr = [], casts = NONE) {")
rep("    K.slay = a.slayer || tier === 0 || task;", "    if (at === 'magic') for (const [n, w] of [[0, 1], [1, 0.15]]) if (casts[n]) for (const [i, q] of casts[n].runes) { K.also.push([i, q, w]); K.cast += w * q * this.toll(i) }      // runes of the aurora with every attack, of the curse once for a monster\n    K.slay = a.slayer || tier === 0 || task;")
rep("runes: sp ? sp.runes : [], cast:", "runes: sp ? sp.runes : [], also: [], cast:")
rep("if (i === j) f[AC] += this.toll(i) * (n - Math.max(1, n - q))\n", "if (i === j) f[AC] += this.toll(i) * (n - Math.max(1, n - q)); if (e.prov && K.also.length) for (const [i, q] of e.prov) for (const [j, n, w] of K.also) if (i === j) f[AC] += w * this.toll(i) * (n - Math.max(1, n - q))\n")
rep("v.lam || 0, task, v.pr), base", "v.lam || 0, task, v.pr, key[0] === '~' ? NONE : v.casts), base")
rep("|${sp ? sp.id : ''}|${K.gain.has(this.SLAY) ? 1 : 0}`", "|${sp ? sp.id : ''}|${K.gain.has(this.SLAY) ? 1 : 0}${K.also.length ? '|' + v.aur + ',' + v.cur : ''}`")
rep("const NUM = 10, KEYS", "const NONE = Object.freeze([]), NUM = 10, KEYS")
open(f, 'w').write(s)
f = d + '/core.js'; s = open(f).read()
rep("(lam ? lam === 1 ? '#fast' : '#safe' : '')", "(lam ? lam === 1 ? '#fast' : lam === 2 ? '#safe' : '#kills' : '')")
rep("ex.includes('fast') ? 1 : ex.includes('safe') ? 2 : 0", "ex.includes('fast') ? 1 : ex.includes('safe') ? 2 : ex.includes('kills') ? 3 : 0")
rep("1 = most experience, food does not matter, 2 = little food, 0 = between.", "1 = most experience, food does not matter, 2 = little food, 0 = between, 3 = most kills.")
rep("return Math.log(f.xp + 1e-9) - Math.log(1 + K.lam * f.need / NUM + K.pay * pay) }", "return Math.log(K.kill ? f.kps : f.xp + 1e-9) - Math.log(1 + K.lam * f.need / NUM + K.pay * pay) }")
rep("} pay += c * f.att * f.casts * f.rune } }", "} pay += c * f.att * f.casts * f.rune; for (const [z, m] of [[v.casts[0], f.att * f.calls], [v.casts[1], f.cast], [v.casts[2], f.att * f.more]]) if (z) for (const [i, q] of z.runes || []) { let n = q; for (const e of worn) if (e.prov) for (const [j, x] of e.prov) if (i === j) n -= x * f.prov; pay += Math.max(1, n) * this.toll(i) * m * f.rune } } }")
open(f, 'w').write(s)
f = d + '/search.js'; s = open(f).read()
rep("for (const lam of [0, 1, 2]) if (lam !== v.lam) c.push({ lam })", "for (const lam of [0, 1, 2, 3]) if (lam !== v.lam) c.push({ lam })")
open(f, 'w').write(s)
