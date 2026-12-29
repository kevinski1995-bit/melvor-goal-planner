# makes tune.js from quick.js: the same random games, each with several random settings of the search (how often which kind of work, how long, ..) in the real worker of the mod
s=open('/tmp/m17/quick.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
a="new Function('self', 'VAR', 'setInterval', src)(self, '', () => { }); goalOf = self.in_.goalOf"
b=r'''/* the settings: -1, 0 or 1 for each, 0 = as it is, +-1 = STEP times more or less */
const MOVES_ = 'drop move source amount split tool wear outfit train variant join trim style ruin pool arm tabs mix ord invest slots trade guard side look hoist shun drill'.split(' '), JOBS_ = 'style zeal ration rival armour campaign menus anneal heat press tidy relay cut hoist sooner forgo omit cross excess vend remade quest vista'.split(' '), LONG_ = 'left tools capes'.split(' '), TODO_ = ['left', 'tools', 'capes', 'forgo', 'cut', 'tidy', 'press', 'hoist', 'relay', 'omit', 'sooner']
const REST_ = 'decay rand ann cool0 cool1 temp1 temp2 fray derby vend pure anew side newl exc launch fixes bytime forgo1 mainly up lowest'.split(' ')
const KEYS_ = [...MOVES_.map(x => 'm.' + x), ...JOBS_.map(x => 'w.' + x), ...[...JOBS_, ...LONG_].map(x => 'd.' + x), ...REST_, ...TODO_.map(x => 't.' + x)], TU = { v: {} }
globalThis.TU_ = TU; TU.set = v => { TU.v = v; TU.m = {}; TU.w = {}; TU.d = {}; for (const x of MOVES_) TU.m[x] = 2.5 ** v['m.' + x]; for (const x of JOBS_) TU.w[x] = 2.5 ** v['w.' + x]; for (const x of [...JOBS_, ...LONG_]) TU.d[x] = 2 ** v['d.' + x]; TU.e = (k, f) => f ** v[k]; TU.of = (k, a, b, c) => [a, b, c][v[k] + 1]
  TU.todo = () => TODO_.map((x, i) => [v['t.' + x], i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]) }; TU.set(Object.fromEntries(KEYS_.map(k => [k, 0])))
let src_ = src; const rep = (a, b, first = false) => { const n = src_.split(a).length - 1; if (first ? n < 1 : n !== 1) throw new Error(n + ' times: ' + a.slice(0, 80)); src_ = src_.replace(a, () => b) }
rep("return MOVES[x] * (z && G > 0 ? Math.min(4, Math.max(0.33, ", "return MOVES[x] * (TU_.m[x] ?? 1) * (z && G > 0 ? Math.min(TU_.of('up', 2, 4, 8), Math.max(TU_.of('lowest', 0.66, 0.33, 0.15), ")
rep("let m, sum = 0; const l = [...S.jobs];", "let m, sum = 0; const l = [...S.jobs].map(([n, [g, c]]) => [n, [g * (TU_.w[n] ?? 1), c]]);")
rep("const [d, f] = J[m], p = f(best,", "const f = J[m][1], d = J[m][0] * (TU_.d[m] ?? 1), p = f(best,", true)
rep("e[0] = e[0] * 0.6 + gain + 2e-6; e[1] = e[1] * 0.6 + Math.max(0.05,", "e[0] = e[0] * TU_.of('decay', 0.4, 0.6, 0.8) + gain + 2e-6; e[1] = e[1] * TU_.of('decay', 0.4, 0.6, 0.8) + Math.max(0.05,")
rep("else if (S.todo.length) m = S.todo.shift(); else if (R.next() < 0.2) m = R.of(l)[0]", "else if (S.todo.length) m = S.todo.shift(); else if (R.next() < TU_.of('rand', 0.08, 0.2, 0.4)) m = R.of(l)[0]")
rep("else if (X[3] && (S.turn = (S.turn || 0) + 1) % 2) m = 'anneal'", "else if (X[3] && (S.turn = (S.turn || 0) + 1) && (TU_.v.ann ? R.next() < TU_.of('ann', 0.3, 0.5, 0.7) : S.turn % 2)) m = 'anneal'")
rep("S.cool = Math.min(8, (S.cool || 0.7) * 1.5)", "S.cool = Math.min(TU_.of('cool1', 4, 8, 16), (S.cool || TU_.of('cool0', 0.35, 0.7, 1.4)) * 1.5)")
rep("anneal: [3, (p, s) => this.anneal(p, s, 0.015)]", "anneal: [3, (p, s) => this.anneal(p, s, 0.015 * TU_.e('temp1', 2.5))]")
rep("heat: [3, (p, s) => this.anneal(p, s, 0.04)]", "heat: [3, (p, s) => this.anneal(p, s, 0.04 * TU_.e('temp2', 2))]")
rep("(S.frays || 0) < Math.max(25, 0.3 * S.all)", "(S.frays || 0) < Math.max(TU_.of('fray', 8, 25, 60), TU_.of('fray', 0.15, 0.3, 0.45) * S.all)")
rep("[0, 4, 18, 30, 35, 55, 60][Math.min(6, duel.length)]", "TU_.of('derby', 0.35, 0.65, 1) * [0, 4, 18, 30, 35, 55, 60][Math.min(6, duel.length)]")
rep("(!S.calm && (S.count.vend ? S.count.vend[1] : 0) < 4 || thrives('vend', 0.06, 0.2))", "(!S.calm && (S.count.vend ? S.count.vend[1] : 0) < TU_.of('vend', 1.5, 4, 10) || thrives('vend', TU_.of('vend', 0.03, 0.06, 0.12), 0.2))")
rep("S.pure < 12", "S.pure < TU_.of('pure', 4, 12, 24)")
rep("(this.anew ?? 4)", "(this.anew ?? TU_.of('anew', 1, 4, 9))")
rep("const X = this.mix || (S.calm ? [0.04, 0.3, 0.02, 1] : MIX)", "const X = (this.mix || (S.calm ? [0.04, 0.3, 0.02, 1] : MIX)).map((x, i) => i < 3 ? Math.min(0.9, x * TU_.e('side', 2)) : x)")
rep("S.side.length < 2 || S.side.length < 6 && R.next() < 0.35", "S.side.length < 2 || S.side.length < 6 && R.next() < TU_.of('newl', 0.18, 0.35, 0.65)")
rep("if (w > 0.002 * best.T && w > 1.2 * (S.waste || 0)) { const p = this.excess(", "if (w > TU_.of('exc', 0.0005, 0.002, 0.008) * best.T && w > 1.2 * (S.waste || 0)) { const p = this.excess(")
rep("P.launch(6, 400,", "P.launch(TU_.of('launch', 3, 6, 12), 400,")
rep("m === 'ruin' || m === 'style' || m === 'shun' ? 60 : 25", "(m === 'ruin' || m === 'style' || m === 'shun' ? 60 : 25) * TU_.e('fixes', 2)")
rep("if (R.next() < 0.6) { const j = this.byTime(p); if (j >= 0) k = j }", "if (R.next() < TU_.of('bytime', 0.35, 0.6, 0.85)) { const j = this.byTime(p); if (j >= 0) k = j }")
rep("forgo: [S.rest === false ? 1 : 5,", "forgo: [S.rest === false ? 1 : TU_.of('forgo1', 2.5, 5, 10),")
rep("this.rng.next() < 0.6 ? l[0] : this.rng.of(l)", "this.rng.next() < TU_.of('mainly', 0.3, 0.6, 0.9) ? l[0] : this.rng.of(l)")
rep("todo: ['left', 'tools', 'capes', 'forgo', 'cut', 'tidy', 'press', 'hoist', 'relay', 'omit', 'sooner']", "todo: TU_.todo()")
if (+process.argv[2].length && process.env.KEYS) { console.log(KEYS_.join(' ')); process.exit() }
new Function('self', 'VAR', 'setInterval', src_)(self, '', () => { }); goalOf = self.in_.goalOf'''
r(a,b)
r("for (const seed of [1, 2]) {      // the quick search twice, what is there after 10, 20, 40 s of CPU and at its end","for (let k = 0, n0 = +(process.env.RUNS || 6), t0 = +(process.env.TS || 0); k < n0; k++) {      // several searches, each with settings of its own (the first of TS = 0 as it is)\n      const seed = 1 + t0 * 100 + k; let y = (g * 977 + seed * 7717) >>> 0; const rr = () => { y = (y + 0x6D2B79F5) >>> 0; let t = Math.imul(y ^ y >>> 15, 1 | y); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }; for (let q = 0; q < 9; q++) rr(); const v = {}; for (const x of KEYS_) v[x] = Math.floor(3 * rr()) - 1; TU.set(v)")
r("if (a.reached) { reached = true; break }","if (a.reached) { reached = true; break } if (process.env.SHOWV) out(JSON.stringify(v))")
r("out(`QUICK g${g} ${seed} - - - - - ${a.secs.toFixed(1)} | ${now}`)","out(`TUNE g${g} ${seed} ${k} - - - - - | ${now}`)")
r("out(`QUICK g${g} ${seed} ${at(10)}","out(`TUNE g${g} ${seed} ${k} ${at(10)}")
r("| ${now} | ${a.last.blocks.length} steps`)","| ${a.last.blocks.length} | ${KEYS_.map(x => '-0+'[v[x] + 1]).join('')} | ${now}`)")
open('/tmp/m17/tune.js','w').write(s)
