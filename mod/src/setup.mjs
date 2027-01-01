/* Goal Planner for Melvor Idle: choose goals, get the fastest plan the planner finds, follow it block by block.
   This file: life cycle, background thread, state of the plan. Reading the game: game.mjs, screen: ui.mjs, planner: worker.js */
const VERSION = '__VERSION__', TABLES = '1.3.1'
export async function setup(ctx) {
  const G = await ctx.loadModule('game.mjs'), X = await ctx.loadModule('text.mjs'), { createUI } = await ctx.loadModule('ui.mjs'), { createAuto } = await ctx.loadModule('auto.mjs'), { createFarm } = await ctx.loadModule('farm.mjs'), { createTown } = await ctx.loadModule('town.mjs'), { createGuide } = await ctx.loadModule('guide.mjs'), A = await ctx.loadModule('aim.mjs'), { t } = X
  await ctx.gameData.addPackage({ $schema: '', namespace: 'goalPlanner', data: { pages: [{ id: 'Planner', customName: 'Goal Planner', media: 'melvor:assets/media/main/milestones_header.png', containerID: 'goal-planner-container', headerBgClass: 'bg-astrology', hasGameGuide: true, canBeDefault: true, sidebarItem: { categoryID: '', icon: 'melvor:assets/media/main/milestones_header.png', after: 'melvorD:Bank' } }] } })

  const sec = ctx.settings.section('Goal Planner'), get = (k, d) => sec.get(k) ?? d
  const sets = [
    { type: 'dropdown', name: 'time', label: t('set_time'), default: '120', options: [['30', t('sec', { n: 30 })], ['120', t('min', { n: 2 })], ['300', t('min', { n: 5 })], ['900', t('min', { n: 15 })]].map(([value, display]) => ({ value, display })) },
    { type: 'switch', name: 'on', label: t('set_on'), default: true, onChange: () => setTimeout(() => S.state === 'ready' && calculate(false, true), 0) },
    { type: 'dropdown', name: 'loot', label: t('set_loot'), default: '30', options: [['0', t('never')], ['10', t('min', { n: 10 })], ['30', t('min', { n: 30 })], ['60', t('min', { n: 60 })], ['120', t('min', { n: 120 })]].map(([value, display]) => ({ value, display })), onChange: () => setTimeout(() => { if (S.plan) { delete S.plan.loot; calculate(false) } }, 0) },
    { type: 'dropdown', name: 'threads', label: t('set_threads'), default: '0', options: [['0', t('auto_n')], ...['1', '2', '3', '4'].map((n) => [n, n])].map(([value, display]) => ({ value, display })), onChange: () => setTimeout(() => ready_ && help(), 0) },
    { type: 'switch', name: 'farm', label: t('set_farm'), hint: t('set_farm_h'), default: true },
    { type: 'dropdown', name: 'town', label: t('set_town'), hint: t('set_town_h'), default: '0', options: ['0', '1', '2', '5', '10'].map((n) => ({ value: n, display: `${n} %` })) },
    { type: 'switch', name: 'casual', label: t('set_casual'), hint: t('set_casual_h'), default: false },
    { type: 'number', name: 'keep', label: t('set_keep'), hint: t('set_keep_h'), default: 0, min: 0 },
    { type: 'switch', name: 'bar', label: t('set_bar'), default: true, onChange: () => setTimeout(() => ui && ui.bar(), 0) },
  ]; sec.add(sets)
  /* the settings with what is chosen now, for the guide */
  const prefs = { get, list: () => sets.map((x) => { const v = get(x.name, x.default); return [x.label, x.type === 'switch' ? t(v ? 'on_' : 'off_') : x.type === 'dropdown' ? (x.options.find((o) => o.value === String(v)) || { display: String(v) }).display : X.num(+v || 0)] }) }

  /* S: everything the screen shows. plan = {seconds, blocks, genes, ptr, base, firstSeconds, made}; blocks before ptr are done */
  const S = { version: VERSION, goals: [], plan: null, state: 'loading', info: {}, meta: null, notes: [], done: 0, auto: false, why: null, note: '', loot: {}, gath: {}, old: null, packs: {}, mark: null, prefs: null, steps: {}, settle: 30, firm: false, heard: 0 }; G.setState(S)      // settle: seconds that a step has to stay the next one before it is taken up. firm: the plan is no first draft any more
  let used = false, crew = false, ready_ = false, lastStuck = 0, ui = null, worker = null, mates = [], ready = null, id = 0, slot = 0
  const key = () => `goalPlanner:plan:${slot}:${game.characterName}`
  /* the game keeps characterStorage only for mods installed from mod.io, so the goals are in localStorage as well (local test of the ZIP) */
  const NEAR = 200, save = () => {
    try { ctx.characterStorage.setItem('goals', S.goals); ctx.characterStorage.setItem('active', !!S.plan) } catch (e) { console.warn('[Goal Planner]', e); try { ctx.characterStorage.removeItem('goals') } catch { /* nothing there */ } }      // too many goals for that store: no old list may stay there
    /* the browser gives a page about 5 million characters, and the saves of the game need them too. Of a long plan only the next steps are stored: the first answer of the planner after loading brings the others back */
    const p = S.plan, cut = p && p.blocks.length > p.ptr + NEAR ? { ...p, part: true, blocks: p.blocks.slice(0, p.ptr + NEAR) } : p, all_ = { v: VERSION, goals: S.goals, done: S.done, plan: cut, auto: S.auto, loot: S.loot, gath: S.gath, old: S.old, packs: S.packs, mark: S.mark, better: S.better, prefs: S.prefs, steps: S.steps, wide: S.wide, sold: S.sold, town: S.town }
    try { if (S.goals.length || Object.keys(S.loot).length || S.town) localStorage.setItem(key(), JSON.stringify(all_)); else localStorage.removeItem(key()) } catch (e) { console.warn('[Goal Planner] plan not stored', e); try { localStorage.removeItem(key()); localStorage.setItem(key(), JSON.stringify({ ...all_, plan: null })) } catch { /* no room at all: the goals are in the save as well */ } }
  }
  const plays = (v) => { const [a, b, c] = String(v).split('.').map(Number); return a === 0 && b === 5 && c >= 18 }      // same model and same form of the plans
  const load = () => {
    let d = null; try { d = JSON.parse(localStorage.getItem(key())) } catch { /* no stored plan */ } const own = ctx.characterStorage.getItem('goals'); S.loot = d && d.loot || {}; S.gath = d && d.gath || {}; S.old = d && d.old || null; S.packs = d && d.packs || {}; S.mark = d && d.mark || null; S.better = d && d.better || 0; S.prefs = d && d.prefs || null; S.steps = d && d.steps || {}; S.wide = !!(d && d.wide); S.sold = d && d.sold || []; S.town = d && d.town || null; S.goals = own || (d && Array.isArray(d.goals) ? d.goals : [])
    if (d && d.plan && JSON.stringify(d.goals) === JSON.stringify(S.goals)) { S.auto = !!d.auto; S.aged = d.v !== VERSION; if (S.aged && !(plays(d.v) && Array.isArray(d.plan.genes) && Array.isArray(d.plan.blocks) && d.plan.blocks[d.plan.ptr])) { S.aged = false; return true } S.plan = d.plan; if (S.plan) G.setWant(S.plan.masteries); S.done = d.done || 0 }      // the plan of a version whose plans the planner can still play goes on from where it is (S.aged: its blocks are made anew at once), any other is made anew
    return own ? !!ctx.characterStorage.getItem('active') : !!S.plan
  }

  /* ---- background thread */
  function start(clean = true) {
    used = false; if (worker) worker.terminate(); if (clean) { crew = false; for (const h of mates) h.w.terminate(); mates = [] } let ok; ready = new Promise((r) => { ok = r })
    const w = worker = new Worker(ctx.getResourceUrl('worker.js'))
    w.onerror = (e) => { console.error('[Goal Planner] worker', e.message); S.state = 'fail'; S.info = { kind: 'error' }; ui && ui.all() }
    w.onmessage = ({ data: m }) => {
      if (w !== worker) return
      if (m.type === 'beat') return beat(); if (m.type === 'meta') { S.meta = m; G.setMeta(m); S.live = G.live(); sync(w) }
      else if (m.type === 'ready') { S.changed = m.changed; notes(); ok(); help() } else if (m.type === 'fail' && !m.id) { console.error('[Goal Planner]', m.error); S.state = 'fail'; S.info = m; ui && ui.all() } else if (m.id === id || m.type === 'lack') receive(m)
    }
    w.postMessage({ type: 'init', tablesUrl: ctx.getResourceUrl('tables.json'), seedsUrl: ctx.getResourceUrl('seeds.json') })
  }
  /* more threads search for the same plan, each with chances of its own: since 0.5.35 one alone is as good as two or three after the first minute, at half the memory (docs/neue-suche.md), so more only run when the player sets that. Only the plans of the first thread are shown; what another one finds goes to it, and once the first round is over its best goes to the others. Browsers may name fewer processors than there are, so the number can be set */
  /* memory: the browser gives the whole tab 4 GB for game, other mods and all searches together, and beyond that it ends the page. A search takes the more the longer the plan is: measured 0.8 GB with short plans and 1.4 GB with 350 steps, where three together had 3.5 GB. After some minutes a search with a short plan has 0.6 to 0.8 GB as well, at times more until the browser cleans up: with three of them the page ended once in the full version (0.5.33, 13 steps), so two are the most. frail: the page was ended while several searches ran, so this time one has to do */
  const BUSY = 'goalPlanner:searches', frail = (() => { try { return localStorage.getItem(BUSY) === '1' } catch { return false } })(), busy = (on) => { try { if (on) localStorage.setItem(BUSY, '1'); else localStorage.removeItem(BUSY) } catch { /* no room */ } }; window.addEventListener('pagehide', () => busy(false)); busy(false)
  const each = (more) => { const n = S.plan ? S.plan.blocks.length - S.plan.ptr + more : 0; return n > 150 ? 1.7e9 : 1.2e9 }
  const many = (more = 0) => { const n = +get('threads', '0'), page = performance.memory ? performance.memory.usedJSHeapSize : 5e8, room = frail ? 1 : Math.max(1, Math.floor((3.4e9 - page) / each(more))); return Math.min(n || 1, room) }
  /* crew: the others start only once there is a first plan. Until then the memory of the searches before has been given back */
  function help() {
    if (!crew) return
    while (mates.length > many() - 1) mates.pop().w.terminate(); busy(many() > 1)
    while (mates.length < many(20) - 1) {      // a plan about as long as the limit does not end and start searches in turn
      const h = { n: mates.length + 1, up: false, w: new Worker(ctx.getResourceUrl('worker.js')) }; mates.push(h); const off = () => { h.w.terminate(); mates = mates.filter((x) => x !== h) }
      h.w.onerror = (e) => { console.warn('[Goal Planner] another search ended', e.message); off() }
      h.w.onmessage = ({ data: m }) => {
        if (!mates.includes(h)) return
        if (m.type === 'meta') { sync(h.w); h.g = gifts; h.up = true; if (job && job.id === id) h.w.postMessage({ ...job, mate: h.n }) } else if (m.type === 'fail' && !m.id) off()
        else if (m.type === 'plan' && m.id === id && !m.rough && !m.roomy && whole(m) < top * 0.9995) { top = whole(m); S.mated = (S.mated || 0) + 1; worker.postMessage({ type: 'mate', id, genes: m.genes, loot: m.loot, seconds: m.seconds }) }
      }
      h.w.postMessage({ type: 'init', tablesUrl: ctx.getResourceUrl('tables.json'), seedsUrl: ctx.getResourceUrl('seeds.json') })
    }
  }
  let job = null, top = Infinity; const whole = (p) => p.seconds + (p.sold || 0)      // sold: the seconds to collect again what the plan sells for the room, plans are compared with them
  const all = (m) => { worker.postMessage(m); for (const h of mates) if (h.up) h.w.postMessage(m) }
  function notes() {
    const l = [t('n_lucky'), t(farm.there() ? farm.enabled() ? 'n_farm2' : 'n_farm1' : 'n_farm'), t('n_eat'), t('n_sell')], v = typeof gameVersion === 'string' ? gameVersion.replace(/^v/, '') : (/v([\d.]+)/.exec(typeof gameTitle === 'string' ? gameTitle : '') || [])[1]
    if (v && !v.startsWith(TABLES)) l.unshift(t('n_version', { a: TABLES, b: v })); if (S.changed) l.push(t('n_changed', { n: S.changed }))
    const off = S.live.no.skills.map((s) => G.skill(s)).filter(Boolean).map((s) => s.name); if (off.length) l.push(t('n_off', { x: off.join(', ') }))
    for (const s in S.live.extra) { const e = S.live.extra[s]; l.push(t('n_extra', { s: G.skill(s).name, x: e.slice(0, 5).join(', ') + (e.length > 5 ? ' …' : '') })) } S.notes = l
  }
  /* what this game has goes to the background thread; again when there is another kind of consumable that the planner cannot make itself */
  let gifts = ''
  function sync(w) { const l = S.live, own = G.gifts(), jobs = G.jobs(S.goals), hunt = S.meta.kills ? hunted(jobs) : []; gifts = sign(own, hunt, jobs); G.setHunted(hunt); w.postMessage({ type: 'sync', acts: l.acts, sell: l.sell, seeds: l.seeds, no: l.no, most: l.most, own, hunt, jobs }) }
  const hunted = (jobs) => [...new Set([...G.plain(S.goals).filter((g) => g.t === 'kills').map((g) => g.monster), ...jobs.flatMap((x) => x.kills.map((z) => z[0]))])].sort(), sign = (own, hunt, jobs) => [Object.keys(own).sort(), hunt, jobs.map((x) => [x.key, x.asked, x.cost, x.kills, x.xp].join())].join('|')      // (what a casual task brings grows with the levels: no reason to begin anew)
  const signed = () => { const l = G.jobs(S.goals); return sign(G.gifts(), S.meta.kills ? hunted(l) : [], l) }
  /* fresh: the goals have changed; otherwise the rest of the plan goes on from the real progress. soft: nothing has happened, the search only starts again from what has been reached by now */
  const EVERY = 600000, open_ = (l) => { const o = l.filter((g) => !(g.t === 'own' && G.built(g) && !G.owned(g.key))); return o.length ? o : l }      // an obstacle that was built and made way for another goal is done
  async function calculate(fresh, soft = false) {
    clearTimeout(wait_); news = false; const me = S.id = ++id, on = get('on', true) !== false, full = +get('time', '120'); if (fresh ? used : S.state === 'work') start(fresh); else all({ type: 'stop' })
    if (fresh) { S.better = 0; S.plan = null; S.done = 0; S.first = 0; S.packs = {}; S.loot = {}; S.gath = {}; S.old = null; S.steps = {}; S.wide = false; S.firm = false; S.drafted = 0 }      // with a new plan all that is there is stock
    S.drafted ||= Date.now(); S.state = 'work'; S.info = {}; ui.all(); await ready; if (me !== id) return; if (signed() !== gifts) sync(worker)
    const p = S.plan, b = p && p.blocks[p.ptr], state = shot(S.minFood, S.minCh), alt = S.pending && !fresh ? S.pending.genes : null; S.pending = null; S.from = state.xp; S.sown = state.farm.on
    const filled = (g) => (g.t === 'pool' ? { ...g, xp: G.poolXP(g) } : g), aims = G.aims(open_(S.goals), G.jobs(S.goals)); S.began = Date.now(); top = Infinity; job = { type: 'plan', id: me, mates: many(), goals: G.plain(open_(S.goals)).map(filled), aims: aims && aims.map(filled), most: G.uses(), pools: G.pools(), found: G.found(), state, alt, loot: 60 * +get('loot', '30'), limit: b && +get('loot', '30') > 0 ? p.loot : undefined, was: b ? Math.max(1, p.seconds - b.t) : 0, genes: b ? p.genes.slice(0, b.g0).filter((g) => g[0] === 'ord').concat(p.genes.slice(b.g0)) : null, budget: fresh ? full : Math.min(full, 45), on, idle: fresh ? 0 : (Date.now() - (S.better || Date.now())) / 1000 }; used = true; if (!fresh) crew = true; worker.postMessage(job); help(); for (const h of mates) if (h.up) { if (h.g !== gifts) { sync(h.w); h.g = gifts } h.w.postMessage({ ...job, mate: h.n }) } S.soft = soft; S.budget = fresh ? full : Math.min(full, 45)
  }
  function receive(m) {
    if (m.type === 'plan' || m.type === 'on' || m.type === 'work') S.heard = Date.now()
    if (m.type === 'plan') {
      crew = true
      if (m.id === id && whole(m) < top) top = whole(m); if (m.id === id && (S.state === 'ready' || m.stage === 'done') && !m.rough) for (const h of mates) if (h.up) h.w.postMessage({ type: 'mate', id, genes: m.genes, loot: m.loot, seconds: m.seconds })
      if (!S.first) S.first = m.seconds; const left = S.plan && whole(S.plan) - (S.plan.blocks[S.plan.ptr] ? S.plan.blocks[S.plan.ptr].t : 0); if (!S.plan || !S.better || m.stage !== 'first' && whole(m) < (S.plan.id === m.id ? whole(S.plan) * 0.9995 : left * 0.99)) S.better = Date.now()      // when the last better plan was found
      const same = S.plan && S.plan.id === m.id, cur = S.plan && S.plan.blocks[S.plan.ptr], old = S.plan
      for (const x of m.blocks) if (x.cost && x.herbs) x.herbs = x.herbs.filter((z) => !x.cost.some((c) => c[0] === z[0]))      // named once, with the costs
      G.setWant(m.masteries); S.plan = { id: m.id, ends: m.ends, list: m.ends && job && job.id === m.id ? job.aims || job.goals : undefined, farm: m.farm, spare: m.spare, seconds: m.seconds, sold: m.sold, begun: m.begun, blocks: m.blocks, genes: m.genes, masteries: m.masteries, roomy: m.roomy, loot: m.loot, rough: m.rough, ptr: 0, base: null, made: same ? S.plan.made : Date.now() - m.elapsed * 1000 }; help()
      S.info = { ...S.info, stage: m.stage, elapsed: m.elapsed, on: 0 }; if (m.stage === 'done') { S.state = 'ready'; S.firm = true }
      const b0 = m.blocks[0]; if (b0) { S.plan.base = G.baseline(b0); if (b0.skill && S.from) S.plan.base.xp = S.from[b0.skill] ?? S.plan.base.xp } advance(false)
      // the block that is running stays: a slightly better plan with another block (below 2 %) waits until it is finished and is then compared again
      const b = S.plan.blocks[S.plan.ptr], other = cur && !(b && b.act === cur.act && b.mon === cur.mon && b.dungeon === cur.dungeon && b.k === cur.k), run = other && cur.dungeon && (game.combat.areaProgress > 0 || game.combat.isEventActive) && m.blocks.some((x) => x.dungeon === cur.dungeon)      // an unfinished run through a dungeon that is needed anyway is never broken off, whatever the new plan would do before it
      if (other && !S.aged && (run || (same || S.soft) && whole(m) > (same ? whole(old) : whole(old) - cur.t - cur.dt * G.progress(cur, old.base || G.baseline(cur)).part) * 0.98) && G.activity(cur).state === 'match') { S.pending = m; S.plan = { ...old, id: m.id } } S.aged = false
      save(); ui.all()
    } else if (m.type === 'better') G.setBetter(m.list)
    else if (m.type === 'quick') G.setQuick(m.list)
    else if (m.type === 'lack') { S.lack = m.list; ui.lack() }
    else if (m.type === 'work') { S.info = { ...S.info, elapsed: m.elapsed }; ui.status() }
    else if (m.type === 'on') { S.info = { ...S.info, on: m.elapsed }; ui.status() }
    else if (m.type === 'try') { S.info = { ...S.info, tries: m.n }; ui.status() }
    else if (m.type === 'reached') { if (S.auto) { for (const g of S.goals) if (g.t === 'gp') auto.cash(g.qty); auto.over(); auto.set(false) } S.plan = null; S.state = 'reached'; save(); ui.all() }
    else if (m.type === 'fail') { if (m.error) console.error('[Goal Planner]', m.error); if (S.aged && S.plan) { S.aged = false; calculate(true); return } if (S.plan) S.state = 'ready'; else { S.state = 'fail'; S.info = m; auto.set(false) } ui.all() }
  }
  /* moves on while the current block is finished; returns the number of finished blocks */
  function advance(refine = true) {
    const p = S.plan; if (!p) return 0; let n = 0; const st = G.stock()
    for (; p.ptr < p.blocks.length; p.ptr++, n++) { const b = p.blocks[p.ptr]; if (!p.base) p.base = G.baseline(b); if (!G.progress(b, p.base, st).done) break; p.base = null; G.finished(b) }
    const b = p.blocks[p.ptr]; if (!n && refine && b && G.stuck(b, st) && Date.now() - lastStuck > 20000 && (S.state !== 'work' || Date.now() - S.began > 60000)) { lastStuck = Date.now(); S.retry = (S.retry || 0) + 1; calculate(false) }
    if (n) { S.done += refine ? n : 0; if (refine) { save(); calculate(false) } } return n
  }
  const farm = createFarm({ S, G, ctx, steers: () => get('farm', true) !== false, gpOf: () => auto.surplus() })
  const shot = (...a) => { const s = G.snapshot(...a); try { s.farm = farm.state() || { on: false } } catch (e) { console.warn('[Goal Planner] farming', e); s.farm = { on: false } } if (S.wide) s.wide = true; try { const l = town.flow(); if (l.length) s.income = l } catch (e) { console.warn('[Goal Planner] township', e) } return s }      // the game as it is, with what grows on the plots
  const auto = createAuto({ S, G, ctx, recalc: () => calculate(false), farm, changed: () => { save(); ui && ui.all() } })
  /* what Township may spend: GP that neither a step nor a goal needs. A step for GP runs up to a fixed amount, so while one is ahead only what goes beyond that is free. Without a plan nothing is: the player may save for something. need: what the steps up to the next one for GP pay, not even the town's own account may touch it, because the plan counts all GP that are there. lack: what the next step for GP still has to bring */
  function budget() {
    const goal = S.goals.reduce((n, g) => n + (g.t === 'gp' ? g.qty : 0), 0), p = S.plan; let left = game.gp.amount - goal; if (!p) return { free: 0, aim: 0 }; if (!S.firm) return null; let need = 0, i = p.ptr; for (; i < p.blocks.length && !(p.blocks[i].cond && p.blocks[i].cond.t === 'gp'); i++) if (p.blocks[i].k === 'buy') need += p.blocks[i].gp || 0; if (i >= p.blocks.length) need += goal; const lack = i < p.blocks.length ? Math.max(0, need + p.blocks[i].cond.qty - game.gp.amount) : null
    const h = p.blocks.slice(p.ptr, p.ptr + 2).map((b) => b.hold), next = p.blocks.slice(p.ptr).find((b) => b.cond && b.cond.t === 'gp'); if (h.length && h.every((x) => x >= 0)) return { free: game.gp.amount - Math.max(...h, goal), aim: next ? next.cond.qty : goal, need, lack }      // hold: what has to be there at the start of a step so that the rest goes as planned
    for (const b of p.blocks.slice(p.ptr)) { if (b.cond && b.cond.t === 'gp') return { free: left - b.cond.qty, aim: b.cond.qty, need, lack }; if (b.k === 'buy') left -= b.gp || 0 } return { free: p.part ? 0 : left, aim: goal, need }
  }
  /* how much longer the goals take when n GP are given away now, as a part of the time that is left. The pace is that up to the next step for GP: what is missing for it by the time until it is done. Without goals nothing takes longer, but the player may save for something: a tenth of what is there. null: not known now */
  function strain(n) {
    const p = S.plan, l = p ? p.blocks.slice(p.ptr) : [], b = budget(); if (!l.length) return S.goals.some((g) => !g.done) ? null : n / Math.max(1, game.gp.amount); if (!b || p.rough) return null
    let all = 0, till = null; l.forEach((x, i) => { const dt = (x.dt || 0) * (i || !p.base ? 1 : 1 - (G.progress(x, p.base).part || 0)); all += dt; if (till === null && x.cond && x.cond.t === 'gp') till = all }); return till === null || !(b.lack > 0) ? 0 : all > 0 ? n / b.lack * till / all : null
  }
  /* how many pieces of an item the goals and the steps from here on use */
  function want(id) { if (!S.plan && S.goals.some((g) => !g.done)) return Infinity; let n = 0; for (const g of S.goals) if (g.t === 'item' && g.item === id) n += g.qty; for (const b of S.plan ? S.plan.blocks.slice(S.plan.ptr) : []) { for (const [i, q] of (b.needs || []).concat(b.cost || [], b.herbs || [])) if (i === id) n += q; if (b.cond && b.cond.t === 'item' && b.cond.item === id) n = Math.max(n, b.cond.qty) } return S.plan && S.plan.part ? Infinity : n }
  const town = createTown({ S, G, budget, strain, share: () => +get('town', '0') / 100, keep: () => Math.max(0, +get('keep', 0) || 0), want, chores: () => auto.chores(get('casual', false) === true, want), changed: () => { save(); ui && ui.town() } })
  /* all goals can be reached in the middle of a block, for example by a better drop than expected */
  function met() { if (!S.goals.length) return false; const st = G.stock(); return G.plain(S.goals).every((g) => { const [a, b] = G.goalPart(g, st); return a >= b }) }
  /* book of what the steps for GP have made (loot) and of what was gathered for them (gath): only loot is sold, and these steps use up nothing else from the bank */
  /* old: what was there before the plan, or came in beside its steps (harvests, what the player does). It only shrinks when it is used up, and it is never sold as loot */
  function tally() {
    const b = S.plan && S.plan.blocks[S.plan.ptr], st = G.stock(), on = b && G.activity(b).state === 'match', m = S.mark, what = G.doing(), still = m && what && m.what === what      // still: the same action as at the last look
    const run = S.note === 'a_earn' || S.note === 'a_slot' || on && b.money ? 'loot' : on ? b.stock ? 'gath' : '' : still ? m.run : ''      // a new plan can already show the next step while the action of the old one still goes on
    const kind = m && (m.run === run || still || !run && !game.activeAction) ? m.run : ''      // only what comes in while the step goes on; what comes in once something else runs belongs to the stock. A step that has run out (nothing is active any more, for example after hours offline) counts to its end
    if (!S.old && S.plan) S.old = Object.fromEntries(st); const mine = on || m && m.on && (still || !game.activeAction)
    if (m) for (const id of new Set([...st.keys(), ...Object.keys(m.st)])) {
      if (id.startsWith('kills:')) continue
      let d = (st.get(id) || 0) - (m.st[id] || 0); if (d > 0 && kind && !(kind === 'loot' && G.grown(id) && !G.makes(b, id))) S[kind][id] = (S[kind][id] || 0) + d
      if (S.old) { if (d > 0 && (!mine || G.grown(id))) S.old[id] = (S.old[id] || 0) + d; if (S.old[id] > (st.get(id) || 0)) S.old[id] = st.get(id) || 0; if (!S.old[id]) delete S.old[id] }
      if (d < 0 && kind) for (const l of [S.gath, S.loot]) if (l[id]) { const q = Math.min(l[id], -d); l[id] -= q; d += q }
    }
    S.mark = { run, what, on: !!mine, st: Object.fromEntries(st) }; for (const l of [S.loot, S.gath]) for (const id in l) { const q = Math.min(l[id], (st.get(id) || 0) - (l === S.gath && S.loot[id] || 0));      // other steps use up the stock first, then what was gathered, the goods last
      if (q > 0) l[id] = q; else delete l[id] }
  }
  let last = 0, seen = null, news = false      // news: something was found that the plan did not count on yet
  let farms = '', tough = 0      // tough: how often in a row the lane for Township has failed
  function beat() {
    if (!ui || !ready_ || Date.now() - last < 900) return; last = Date.now(); const fm = `${farm.there()}${farm.enabled()}`; if (fm !== farms) { farms = fm; if (S.live) { notes(); ui.notes() } if (S.plan && !loadingOfflineProgress && S.sown !== !!farm.state()) calculate(false) }
    if (!loadingOfflineProgress) { G.remember(); tally() }
    if (!loadingOfflineProgress) try { town.tick(); ui.town(); tough = 0 } catch (e) { console.warn('[Goal Planner] township', e); if (++tough > 5) { tough = 0; town.set(false) } }
    if (S.plan && !loadingOfflineProgress) { const f = G.luck(); if (seen && [...f].some((x) => !seen.has(x))) news = true; seen = f }
    if (!loadingOfflineProgress && S.goals.length) { const n = S.goals.filter((g) => g.done).length; if (S.auto) auto.claim(); for (const g of S.goals) if (g.t === 'task' && !g.done && !G.openTask(g)) g.done = true; if (S.goals.filter((g) => g.done).length > n) { save(); ui.all(); if ((S.plan || S.state === 'work') && !met()) calculate(false) } }      // a casual task can come up again later: this goal was the one that is gone
    if (S.plan && !loadingOfflineProgress) { if (met()) { id++; all({ type: 'stop' }); receive({ type: 'reached' }); return } if (!advance()) ui.tick(); if (S.sale) { S.sale = false; save(); ui.notes() } if (!S.firm && !S.plan.rough && Date.now() - S.drafted > 2000 * S.settle) S.firm = true; auto.tick(); if (S.state === 'ready' && S.info.on && Date.now() - S.began > (news ? 60000 : EVERY)) calculate(false, true) } if (S.state === 'work') { S.info.elapsed = Math.min(S.budget || 0, (Date.now() - S.began) / 1000); ui.status() } else if (S.state === 'ready') ui.status(); ui.town()
  }
  /* the town repaired as a whole, by the player or by a mod like Semi Auto Township (every hour, also while the game was closed): paid by the town like its own repairs */
  ctx.patch(Township, 'subtractRepairAllCosts').replace(function (pay, costs) { let done = false; const f = () => { done = true; return pay(costs) }; try { return town.pays(f) } catch (e) { if (done) throw e; console.warn('[Goal Planner] township', e); return f() } })
  ctx.patch(Skill, 'addXP').after(function (r, n, a) { try { if (ready_) G.count(this.id, a) } catch (e) { console.warn('[Goal Planner]', e) } return r })
  /* the goals have changed: a plan that is there goes on for the few seconds in which more is chosen, then it is made anew by itself. less: something was taken away or changed, so nothing of the old plan may stay */
  let wait_ = 0, less_ = false
  function goals_(less) {
    clearTimeout(wait_); if (!S.goals.length) { less_ = false; act.end(); return } less_ ||= less; if (S.state === 'reached' || S.state === 'fail') S.state = 'idle'; save(); ui.all()
    if (S.plan || S.state === 'work') wait_ = setTimeout(() => { const l = less_; less_ = false; if (S.plan || S.state === 'work') calculate(l || !S.plan) }, 4000)
  }
  const act = {
    every: EVERY,
    ask(items) { worker.postMessage({ type: 'ask', items, state: shot(), pools: G.pools(), found: G.found() }) },
    auto(v = !S.auto) { if (v && !S.plan && S.goals.length) calculate(true); auto.set(v) },
    add(...l) { S.goals.push(...l); goals_(false) }, put(n, g) { S.goals.splice(n, 1, g); goals_(true) }, remove(n) { S.goals.splice(n, 1); goals_(true) }, clear() { S.goals = []; goals_(true) },
    plan() { if (S.goals.length) calculate(true) }, replan() { S.plan ? calculate(false) : calculate(true) },
    end() { id++; clearTimeout(wait_); if (used) start(); auto.set(false); S.plan = null; S.why = null; S.state = 'idle'; save(); ui.all() },
    skip() { const p = S.plan; if (p && p.ptr < p.blocks.length - 1) { p.ptr++; p.base = null; S.done++; advance(false); save(); ui.all() } },
  }

  ctx.onCharacterLoaded(() => {
    slot = typeof currentCharacter === 'number' ? currentCharacter : 0; try { const d = JSON.parse(localStorage.getItem(key())); if (d && d.auto && d.plan) auto.watch(d.plan.blocks[d.plan.ptr]) } catch { /* no stored plan */ }
  })
  ctx.onInterfaceReady(async () => {
    const active = load(); ui = createUI({ S, G, X, A, act, farm, town, showBar: () => get('bar', true) !== false, guide: createGuide({ S, G, X, farm, town, prefs, kinds: X.KINDS, low: auto.LOW, version: VERSION }) }); start(); ui.all(); await ready
    if (S.plan) { S.first = S.plan.seconds; advance(false); S.plan.ptr < S.plan.blocks.length || active ? calculate(false) : act.end() } else if (active && S.goals.length) calculate(true); else { S.state = 'idle'; ui.all() }
    ready_ = true; setInterval(beat, 1000)
  })
  ctx.api({ state: () => S, act, farm, town, budget, strain, want, chores: (items) => auto.chores(items, want), progress: G.progress, baseline: G.baseline })
}
