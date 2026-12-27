'use strict'
/* gap.js: made from roam.js by gap.py. How far is the quick search from a long one? For random games: two runs of S1 seconds and one of S2 seconds from the same state; PAIR = both plans, when they differ by more than 4 %
   node roam.js <dist folder/> <js folder/> <part/parts> <games per part> [secs first plan] [secs per later plan] [later plans] [seed]
   Random games in the real worker of the mod: a random running game (new, the player's rebuilt one, or somewhere in a stored plan), random goals, a first plan, then the game goes on (to the end of a step, or in the middle of one,
   with or without chance) and is planned anew as the mod does it. Reports: no plan, crashes, plans that do not play from the state they were made for, plans that get longer. All on the clock of the CPU time. env ONLY=<game>: this one alone, SHOW=1 */
const { performance: perf_ } = require('perf_hooks'), B0 = Date.now(), C0 = process.threadCpuUsage(), cpu = () => { const u = process.threadCpuUsage(); return (u.user - C0.user + u.system - C0.system) / 1000 }
Date.now = () => B0 + Math.floor(cpu()); perf_.now = cpu; if (globalThis.performance !== perf_) globalThis.performance.now = cpu
const fs = require('fs'), zlib = require('zlib'), [, , DD, JS, part = '0/1', games = 5, S1 = 12, S2 = 6, HOPS = 2, SEED = 1] = process.argv, [i0, n0] = part.split('/').map(Number), H = 3600
const { Search } = require(JS + 'search.js'), { Core } = require(JS + 'core.js'), { Conv } = require(JS + 'convert.js'), raw = fs.readFileSync(DD + 'tables.json', 'utf8'), T = JSON.parse(fs.readFileSync(JS + 'tables.json', 'utf8')), seeds = JSON.parse(fs.readFileSync(DD + 'seeds.json')); T.loot = T.stock = 1800
const C = new Conv(T), map = l => new Map(l.map((x, n) => [x, n])), ix = { item: map(T.items), skill: map(T.skills), mast: map(T.mids), mark: map(T.marks), boost: map(T.boosts.map(b => b.key)) }, X = L => T.xpt[L - 1]
let z = 1; const R = () => { z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }, of = l => l[Math.floor(R() * l.length)], out = (...l) => console.log(...l), short = s => String(s).replace(/melvor[A-Z]\w*:/g, '')
const root = (P, s) => {
  const st = P.root(); st.xp.fill(0); for (const k in s.xp) st.xp[ix.skill.get(k)] = s.xp[k]; for (const k in s.mxp) st.mxp[ix.mast.get(k)] = s.mxp[k]; for (const k in s.pool) st.pool[ix.skill.get(k)] = s.pool[k]
  for (const k in s.items) if (ix.item.has(k)) st.items[ix.item.get(k)] = s.items[k]; for (const k in s.marks) st.marks[ix.mark.get(k)] = s.marks[k]; for (const k of s.own) st.own[ix.boost.get(k)] = 1
  st.free = new Array(P.nI).fill(0); st.hold = new Array(P.nI).fill(0); const loot = s.loot || {}, gath = s.gath || {}; for (const k in s.items) { const i = ix.item.get(k); if (i !== undefined) { st.free[i] = Math.min(s.items[k], loot[k] || 0); st.hold[i] = Math.max(0, s.items[k] - (loot[k] || 0) - (gath[k] || 0)) } }
  if (s.old) { st.old = new Array(P.nI).fill(0); for (const k in s.items) { const i = ix.item.get(k); if (i !== undefined) st.old[i] = Math.min(s.items[k], s.old[k] || 0) } }
  st.bank = s.bank || 0; st.bt = new Uint8Array(P.nB); for (const [k, n, on] of s.built || []) st.bt[ix.boost.get(k)] = (on ? 128 : 0) | Math.min(127, n)
  st.ok = 0; P.relink(st); st.gp = s.gp; return st
}
/* the state of block k of plan p in the format of the mod; part: that share of the block is done; luck: what fell by the way is there as often as chance wants it */
const format = (P, p, st, k, s0) => {
  const fl = Math.floor, q = x => x < 1 ? (x >= 0.3 ? 1 : 0) : Math.floor(x + 1e-6), o = { xp: {}, mxp: {}, pool: {}, items: {}, marks: {}, own: [], gp: fl(st.gp), bank: st.bank, built: [], loot: {}, gath: {} }
  T.skills.forEach((n, i) => o.xp[n] = st.xp[i]); T.mids.forEach((n, i) => { if (st.mxp[i] > 0) o.mxp[n] = st.mxp[i] }); T.skills.forEach((n, i) => { if (st.pool[i] > 0) o.pool[n] = st.pool[i] })
  T.items.forEach((n, i) => { const a = q(st.items[i]); if (a > 0) { o.items[n] = a; const f = fl(st.free && st.free[i] || 0), g = Math.max(0, fl(a - f - (st.hold ? P.heldof(st, i) || 0 : 0))); if (f > 0) o.loot[n] = f; if (g > 0) o.gath[n] = g; if (s0) { o.old ??= {}; const z = Math.min(a, (s0.old || s0.items)[n] || 0); if (z > 0) o.old[n] = z } } })
  T.marks.forEach((n, i) => { if (st.marks[i] > 0) o.marks[n] = fl(st.marks[i]) }); T.boosts.forEach((b, g) => { if (st.own[g]) o.own.push(b.key); if (st.bt[g] & 127) o.built.push([b.key, st.bt[g] & 127, !!(st.bt[g] & 128)]) })
  o.occ = Math.min(P.slots(st), Math.round(P.filled(st))); return o
}
const cut = (P, p, k, share, luck, s0) => {
  let [t, st0] = p.snap[k]; const st = P.copy(st0), g = p.genes[k], dt = p.snap[k + 1][0] - t; if (share > 0 && dt * share > 1 && g.k === 'do') { st.cm = undefined; st.ok = 0; P.play(st, t, { ...g, u: ['sec', g.u[0] === 'gp' || g.u[0] === 'sec' && g.u[1] === 1 ? 1 : 0, dt * share] }, k, Infinity, null); t += dt * share }
  st.items = Array.from(st.items); st.hold = Array.from({ length: P.nI }, (_, i) => P.heldof(st, i) || 0); st.free = Array.from(st.free || new Array(P.nI).fill(0)); st.marks = Array.from(st.marks)
  { const later = new Set(), anew = new Set(), lying = new Set(P.lying), l = []; for (let j = k; j < p.genes.length; j++) { const g = p.genes[j]; if (g.k === 'anew' && !later.has(g.i)) anew.add(g.i); for (const i of p.uses[j] || []) if (!anew.has(i)) later.add(i) }
    T.items.forEach((_, i) => { if (lying.has(i) && st.items[i] > 1e-9 && !later.has(i) && !P.stays(i, st.items[i])) l.push([i, (T.again && T.again[i] > 0 ? T.again[i] : 0) * Math.min(st.items[i], P.enough[i])]) }); l.sort((a, b) => a[1] - b[1]); while (l.length && P.filled(st) > P.slots(st) - 2) { const [i] = l.shift(); st.items[i] = 0; st.free[i] = 0 } }
  if (luck) {
    const poisson = m => { let n = 0, q = Math.exp(-m), x = R(); for (let y = q; x > y && n < 200; y += q) { n++; q *= m / n } return n }, near = (get, i, own) => { let g = 0, low = Infinity, z = 0; for (let j = 0; j < k; j++) if (p.genes[j].k === 'do' && own(p.genes[j])) z = j + 1; for (let j = z; j <= k; j++) low = Math.min(low, get(p.snap[j][1])[i]); for (let j = z; j < k; j++) { const d = get(p.snap[j + 1][1])[i] - get(p.snap[j][1])[i]; if (d > 1e-9 && p.genes[j].k === 'do' && !own(p.genes[j])) g += d } return Math.min(g, get(st)[i] - low) }
    for (let i = 0; i < P.nI; i++) { const n = st.items[i]; if (!(n > 1e-6) || n > 30 || !/^melvor/.test(T.items[i])) continue; const g = Math.min(n, near(s => s.items, i, x => x.u[0] === 'have' && x.u[1] === i || x.a !== 'AGI' && P.mains(x.a).has(i))), whole = y => { const w = Math.floor(y + 1e-6); return y - w > 1e-6 && R() < y - w ? w + 1 : w }
      if (!(g > 1e-6)) { if (Math.abs(n - Math.round(n)) > 1e-6) st.items[i] = whole(n); continue } const base = P.place[i] >= 0 ? Math.max(n - g, Math.min(n, p.snap[0][1].items[i])) : n - g, x = whole(base + poisson(g)); st.items[i] = x; for (const f of ['free', 'hold']) st[f][i] = Math.min(st[f][i], x) }
    T.marks.forEach((m, i) => { const n = st.marks[i], g = Math.min(n, near(s => s.marks, i, x => x.u[0] === 'marks' && x.u[1] === i)); if (g > 1e-6 && n < 60) st.marks[i] = Math.max(n > 1 ? 1 : 0, n - g + poisson(g)) })
  }
  const K = self.in_.C(), genes = p.genes.slice(k).flatMap(x => { const a = K.to(x); return Array.isArray(a[0]) ? a : x.rank ? [[...a, ...[0, '', '', 0].slice(a.length - 4), x.note || null, x.rank]] : x.note ? [[...a, ...[0, '', '', 0].slice(a.length - 4), x.note]] : [a] })
  return { state: format(P, p, st, k, s0), genes, seconds: p.T - t, was: p.T - p.snap[k][0], limit: P.loot }
}
/* the player does something else for a while: sells things, spends GP, trains and collects at will */
const other = s => {
  for (const i of Object.keys(s.items)) if (/^melvor/.test(i) && R() < 0.25) for (const f of ['items', 'loot', 'gath', 'old']) if (s[f]) delete s[f][i]; s.gp = Math.floor(s.gp * of([0, 0.3, 1, 1])); for (let n = Math.floor(R() * 4); n > 0; n--) { const k = of(SK), L = T.xpt.filter(x => x <= s.xp[k]).length; if (L < 95) s.xp[k] = X(L + 1 + Math.floor(R() * 4)) + 1 }
  const count = () => Object.keys(s.items).filter(i => /^melvor/.test(i)).length; let kinds = count(); const room = 20 + s.bank; for (let n = Math.floor(R() * 15); n > 0 && kinds < room; n--) { const i = T.items[of(easy)]; if (!s.items[i]) { s.items[i] = 1 + Math.floor(R() * 200); kinds++ } } s.occ = Math.min(room, count())
}
/* the player's game of 24.12., rebuilt */
const kko = () => {
  const L = { Attack: 30, Strength: 21, Defence: 20, Hitpoints: 26, Prayer: 4, Farming: 41, Township: 30, Woodcutting: 10, Fishing: 73, Firemaking: 2, Cooking: 16, Mining: 10, Smithing: 11, Fletching: 2, Crafting: 8 }, xp = {}, items = {}; for (const s of T.skills) { const n = L[s.split(':')[1]]; xp[s] = n > 1 ? X(n) + 5 : 0 }
  for (const x of 'Raw_Shrimp:32,Raw_Sardine:30,Normal_Logs:200,Oak_Logs:90,Copper_Ore:60,Tin_Ore:50,Iron_Ore:20,Bronze_Bar:12,Coal_Ore:5,Bones:80,Feathers:300,Raw_Chicken:40,Raw_Beef:12,Raw_Herring:3,Raw_Trout:4,Raw_Salmon:9,Shrimp:15,Bird_Nest:2,Ashes:12,Bronze_Helmet:1,Bronze_Scimitar:1,Iron_Dagger:1,Leather:4,Cowhide:3,Rune_Essence:15,Air_Rune:60,Mind_Rune:40,Bronze_Arrows:50,Topaz:1,Sapphire:1,Stardust:20,Rope:1,Old_Boot:2,Seaweed:6,Potato:120,Onion:80,Cabbage:40,Garum_Herb:30,Sourweed_Herb:12,Compost:20,Black_Dagger:1,Amulet_of_Fishing:1,Signet_Ring_Half_A:1,Raw_Lobster:12,Raw_Swordfish:3,Raw_Anglerfish:40,Raw_Fanfish:60,Raw_Crab:5,Leather_Gloves:3,Bronze_Shield:1'.split(',')) { const [k, q] = x.split(':'), i = ['melvorD:' + k, 'melvorF:' + k].find(y => ix.item.has(y)); if (i) items[i] = +q }
  let n = Object.keys(items).length; for (const i of T.items) { if (n >= 66) break; if (!items[i] && /^melvorD:\w+(Seeds?|_Gem|Bow)$/.test(i)) { items[i] = 5; n++ } } return { xp, mxp: {}, pool: {}, items, marks: {}, own: [], gp: of([781, 20000, 400000]), bank: 48, occ: 66, built: [] }
}
const fresh = () => { const xp = {}; for (const s of T.skills) xp[s] = s === 'melvorD:Hitpoints' ? X(10) + 1 : 0; return { xp, mxp: {}, pool: {}, items: {}, marks: {}, own: [], gp: 0, bank: 0, occ: 0, built: [] } }
const names = Object.keys(seeds).filter(k => T.goals[k] && !/_over$/.test(k)), P0 = new Search(T, T.goals.all60, 1); P0.estimate()
const easy = T.items.map((_, i) => i).filter(i => /^melvor/.test(T.items[i]) && P0.unit(i) > 0 && P0.unit(i) < 40000), SK = T.skills.filter(s => !/Farming|Township/.test(s)), owns = T.boosts.map((b, g) => g).filter(g => T.boosts[g].ok && T.boosts[g].gp < 3e7), dungs = T.items.filter(i => i.startsWith('cleared:')).map(i => i.slice(8))
const between = () => { for (let n = 0; n < 6; n++) { const g = of(names), l = JSON.parse(JSON.stringify(seeds[g])), x = typeof l === 'string' ? JSON.parse(l) : l instanceof Uint8Array ? JSON.parse(Buffer.from(l)) : l; if (x.length > 900) continue; const P = new Search(T, T.goals[g], 1); P.loot = 1800; const p = P.plan(x.map(y => C.from(y))); P.slims = false; if (!P.repair(p, Infinity, 0, 60)) continue; const k = Math.floor(R() * p.genes.length); return [`${g} step ${k} of ${p.genes.length}`, format(P, p, P.copy(p.snap[k][1]), k)] } return ['new', fresh()] }
const goal = far => { const k = of(['level', 'level', 'level', 'item', 'item', 'item', 'gp', 'mastery', 'mastery', 'own', 'own', 'dungeon', 'all', 'pool']), hi = far ? [60, 70, 80, 90, 99] : [20, 30, 40, 50, 60]; switch (k) {
  case 'level': return { t: 'level', skill: of(SK), level: of(hi) }; case 'item': { const i = of(easy), q = Math.max(1, Math.round(of([1, 1, 10, 100, 1000]) * Math.min(1, (far ? 40 : 3) * H / P0.unit(i) / 100))); return { t: 'item', item: T.items[i], qty: q } }
  case 'gp': return { t: 'gp', qty: of(far ? [1e6, 5e6, 2e7, 1e8] : [2e4, 1e5, 1e6]) }; case 'mastery': return { t: 'mastery', action: of(T.mids), level: of(far ? [50, 60, 80, 99] : [10, 20, 30]) }; case 'own': return { t: 'own', key: T.boosts[of(owns)].key }
  case 'dungeon': return { t: 'dungeon', dungeon: of(dungs), qty: of([1, 1, 5]) }; case 'all': return { t: 'all', level: of(far ? [50, 60, 70, 80] : [20, 30, 40]) }; case 'pool': { const s = of(SK.filter(s => T.nm[ix.skill.get(s)] > 0)); return { t: 'pool', skill: s, xp: Math.round(T.nm[ix.skill.get(s)] * 500000 * of(far ? [0.25, 0.5, 0.95] : [0.02, 0.1])) } } } }
const named = l => l.map(g => short(g.t === 'level' ? g.skill + ' ' + g.level : g.t === 'item' ? g.qty + ' ' + g.item : g.t === 'gp' ? g.qty + ' GP' : g.t === 'mastery' ? 'mastery ' + g.action + ' ' + g.level : g.t === 'own' ? 'own ' + g.key : g.t === 'dungeon' ? g.qty + 'x ' + g.dungeon : g.t === 'all' ? 'all ' + g.level : 'pool ' + g.skill + ' ' + g.xp)).join(' + ')
const dump = x => { const s = zlib.gzipSync(JSON.stringify(x), { level: 9 }).toString('base64'); return s.length < 9000 ? 'DUMP ' + s : 'DUMP too long ' + s.length }
/* the worker of the mod, in this process */
let wait = null, id = 0, goalOf; const self = { postMessage(m) { if (wait) wait(m) } }, src = fs.readFileSync(DD + 'worker.js', 'utf8').replace('function goalOf(goals) {', 'self.in_ = { GS: () => GoalSearch, Core: () => Core, root: (...l) => root(...l), T: () => T, C: () => C, from: l => from(l), goalOf }; function goalOf(goals) {')
/* the settings: -1, 0 or 1 for each, 0 = as it is, +-1 = STEP times more or less */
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
new Function('self', 'VAR', 'setInterval', src_)(self, '', () => { }); goalOf = self.in_.goalOf
const ask = (m, secs) => new Promise(r => { const t0 = Date.now(), o = { stages: [], last: null }, end = x => { clearInterval(W); wait = null; r({ ...o, ...x, secs: (Date.now() - t0) / 1000 }) }, W = setInterval(() => { if (Date.now() - t0 > 1000 * (secs * 4 + 90)) end({ late: true }) }, 500); wait = x => { if (process.env.SHOW) out('   ', ((Date.now() - t0) / 1000).toFixed(1), x.type, x.stage || '', x.seconds ? (x.seconds / H).toFixed(2) + ' h' : JSON.stringify(x).slice(0, 160)); if (x.id !== undefined && x.id !== m.id) return; if (x.type === 'plan') { o.last = x; o.stages.push([+((Date.now() - t0) / 1000).toFixed(1), x.stage, x.seconds]); if (x.stage === 'done') end({}) } else if (x.type === 'fail' || x.type === 'reached' || x.type === 'lack') end({ [x.type]: x }) }; self.onmessage({ data: m }) })
let bad = 0, n = 0, now = ''; const wrong = (what, x) => { bad++; out('BAD', now, '|', what); if (bad < 3 && x) out(dump(x)) }
process.on('unhandledRejection', e => { out('BAD crash', now, '|', String(e && e.stack || e && JSON.stringify(e) || e).slice(0, 700)); process.exit(1) }); process.on('uncaughtException', e => { out('BAD crash', now, '|', String(e && e.stack || e).slice(0, 700)); process.exit(1) })
const main = async () => {
  await new Promise(r => { wait = x => { if (x.type === 'meta') { wait = null; r() } }; self.onmessage({ data: { type: 'init', tables: JSON.parse(raw), seeds } }) })
  const list = process.env.ONLY ? [+process.env.ONLY] : [...Array(+games).keys()].map(k => i0 + k * n0); let hops = 0, longer = 0, sum = 0, smalls = 0, twins = 0, mended = 0, firstly = 0, slowest = 0
  for (const g of list) {
    z = (g + 1) * 7919 + SEED * 104729; for (let k = 0; k < 5; k++) R(); const w = R(); const [name, s0] = w < 0.2 ? ['new', fresh()] : w < 0.45 ? ['kko', kko()] : between(), far = R() < 0.6, goals = [...Array(of([1, 1, 2, 2, 3, 5]))].map(() => goal(far)), pools = R() < 0.4 ? T.skills.map(() => 10) : undefined; now = `g${g} ${name}${pools ? ' pools' : ''} | ${named(goals)}`
    const t0 = Date.now(), runs = []; let reached = false
    for (let k = 0, n0 = +(process.env.RUNS || 6), t0 = +(process.env.TS || 0); k < n0; k++) {      // several searches, each with settings of its own (the first of TS = 0 as it is)
      const seed = 1 + t0 * 100 + k; let y = (g * 977 + seed * 7717) >>> 0; const rr = () => { y = (y + 0x6D2B79F5) >>> 0; let t = Math.imul(y ^ y >>> 15, 1 | y); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }; for (let q = 0; q < 9; q++) rr(); const v = {}; for (const x of KEYS_) v[x] = Math.floor(3 * rr()) - 1; TU.set(v)
      const a = await ask({ type: 'plan', id: ++id, goals, budget: +S1, on: false, seed: g * 10 + seed, loot: 1800, state: s0, pools }, +S1); if (a.reached) { reached = true; break } if (process.env.SHOWV) out(JSON.stringify(v))
      if (!a.last) { wrong(a.fail ? 'fail ' + JSON.stringify(a.fail).slice(0, 300) : a.lack ? 'lack ' + JSON.stringify(a.lack).slice(0, 300) : 'no plan after ' + a.secs.toFixed(0) + ' s', { state: s0, goals, pools }); out(`TUNE g${g} ${seed} ${k} - - - - - | ${now}`); continue } runs.push(a)
      const at = s => { let x = null; for (const [t, , y] of a.stages) if (t <= s) x = y; return x === null ? '-' : (x / H).toFixed(3) }; out(`TUNE g${g} ${seed} ${k} ${at(10)} ${at(20)} ${at(40)} ${(a.last.seconds / H).toFixed(3)} ${a.stages[0][0]} ${a.secs.toFixed(1)} | ${a.last.blocks.length} | ${KEYS_.map(x => '-0+'[v[x] + 1]).join('')} | ${now}`)
    } n++; if (reached) out(now, 'reached')
  }
  out(`games ${n} bad ${bad}, ${(cpu() / 1000).toFixed(0)} s of CPU`)
}
main()
