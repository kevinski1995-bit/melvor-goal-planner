/* Goal Planner for Melvor Idle: choose goals, get the fastest plan the planner finds, follow it block by block.
   This file: life cycle, background thread, state of the plan. Reading the game: game.mjs, screen: ui.mjs, planner: worker.js */
const VERSION = '__VERSION__', TABLES = '1.3.1'
export async function setup(ctx) {
  const G = await ctx.loadModule('game.mjs'), X = await ctx.loadModule('text.mjs'), { createUI } = await ctx.loadModule('ui.mjs'), { t } = X
  X.setLanguage('auto')
  await ctx.gameData.addPackage({ $schema: '', namespace: 'goalPlanner', data: { pages: [{ id: 'Planner', customName: 'Goal Planner', media: 'melvor:assets/media/main/milestones_header.png', containerID: 'goal-planner-container', headerBgClass: 'bg-astrology', hasGameGuide: false, canBeDefault: true, sidebarItem: { categoryID: '', icon: 'melvor:assets/media/main/milestones_header.png', after: 'melvorD:Bank' } }] } })

  const sec = ctx.settings.section('Goal Planner'), get = (k, d) => sec.get(k) ?? d
  sec.add([
    { type: 'dropdown', name: 'time', label: t('set_time'), default: '120', options: [['30', t('sec', { n: 30 })], ['120', t('min', { n: 2 })], ['300', t('min', { n: 5 })], ['900', t('min', { n: 15 })]].map(([value, display]) => ({ value, display })) },
    { type: 'switch', name: 'bar', label: t('set_bar'), default: true, onChange: () => setTimeout(() => ui && ui.bar(), 0) },
    { type: 'dropdown', name: 'lang', label: t('set_lang'), default: 'auto', options: [{ value: 'auto', display: t('auto') }, { value: 'de', display: 'Deutsch' }, { value: 'en', display: 'English' }], onChange: (v) => setTimeout(() => { X.setLanguage(v); ui && ui.all() }, 0) },
  ])

  /* S: everything the screen shows. plan = {seconds, blocks, genes, ptr, base, firstSeconds, made}; blocks before ptr are done */
  const S = { version: VERSION, goals: [], plan: null, state: 'loading', info: {}, meta: null, notes: [], done: 0 }
  let ui = null, worker = null, ready = null, id = 0, slot = 0
  const key = () => `goalPlanner:plan:${slot}:${game.characterName}`
  const save = () => { try { ctx.characterStorage.setItem('goals', S.goals); ctx.characterStorage.setItem('active', !!S.plan) } catch (e) { console.warn('[Goal Planner]', e) } try { if (S.plan) localStorage.setItem(key(), JSON.stringify({ goals: JSON.stringify(S.goals), done: S.done, plan: S.plan })); else localStorage.removeItem(key()) } catch (e) { console.warn('[Goal Planner] plan not stored', e) } }
  const load = () => { S.goals = ctx.characterStorage.getItem('goals') || []; try { const d = JSON.parse(localStorage.getItem(key())); if (d && d.goals === JSON.stringify(S.goals)) { S.plan = d.plan; S.done = d.done || 0 } } catch { /* no stored plan */ } return !!ctx.characterStorage.getItem('active') }

  /* ---- background thread */
  function start() {
    if (worker) worker.terminate(); let ok; ready = new Promise((r) => { ok = r })
    const w = worker = new Worker(ctx.getResourceUrl('worker.js'))
    w.onerror = (e) => { console.error('[Goal Planner] worker', e.message); S.state = 'fail'; S.info = { kind: 'error' }; ui && ui.all() }
    w.onmessage = ({ data: m }) => {
      if (w !== worker) return
      if (m.type === 'meta') { S.meta = m; G.setMeta(m); const l = G.live(); S.live = l; w.postMessage({ type: 'sync', acts: l.acts, sell: l.sell }) }
      else if (m.type === 'ready') { S.changed = m.changed; notes(); ok() } else if (m.type === 'fail' && !m.id) { console.error('[Goal Planner]', m.error); S.state = 'fail'; S.info = m; ui && ui.all() } else if (m.id === id) receive(m)
    }
    w.postMessage({ type: 'init', tablesUrl: ctx.getResourceUrl('tables.json'), seedsUrl: ctx.getResourceUrl('seeds.json') })
  }
  function notes() {
    const l = [t('n_lucky'), t('n_farm'), t('n_eat')], v = typeof gameVersion === 'string' ? gameVersion.replace(/^v/, '') : (/v([\d.]+)/.exec(typeof gameTitle === 'string' ? gameTitle : '') || [])[1]
    if (game.petManager && game.petManager.unlocked && game.petManager.unlocked.size) l.push(t('n_pets')); if (v && !v.startsWith(TABLES)) l.unshift(t('n_version', { a: TABLES, b: v })); if (S.changed) l.push(t('n_changed', { n: S.changed }))
    for (const s in S.live.extra) { const e = S.live.extra[s]; l.push(t('n_extra', { s: G.skill(s).name, x: e.slice(0, 5).join(', ') + (e.length > 5 ? ' …' : '') })) } S.notes = l
  }
  /* fresh: the goals have changed; otherwise the rest of the plan goes on from the real progress */
  async function calculate(fresh) {
    const me = ++id, full = +get('time', '120'); if (fresh || S.state === 'work') start(); else worker.postMessage({ type: 'stop' })
    if (fresh) { S.plan = null; S.done = 0; S.first = 0 } S.state = 'work'; S.info = {}; ui.all(); await ready; if (me !== id) return
    const p = S.plan, b = p && p.blocks[p.ptr]
    worker.postMessage({ type: 'plan', id: me, goals: S.goals, state: G.snapshot(), genes: b ? p.genes.slice(b.g0) : null, budget: fresh ? full : Math.min(full, 45) }); S.budget = fresh ? full : Math.min(full, 45)
  }
  function receive(m) {
    if (m.type === 'plan') {
      if (!S.first) S.first = m.seconds
      const same = S.plan && S.plan.id === m.id; S.plan = { id: m.id, seconds: m.seconds, blocks: m.blocks, genes: m.genes, ptr: 0, base: null, made: same ? S.plan.made : Date.now() - m.elapsed * 1000 }
      S.info = { ...S.info, stage: m.stage, elapsed: m.elapsed }; if (m.stage === 'done') S.state = 'ready'; advance(false); save(); ui.all()
    } else if (m.type === 'work') { S.info = { ...S.info, elapsed: m.elapsed }; ui.status() }
    else if (m.type === 'try') { S.info = { ...S.info, tries: m.n }; ui.status() }
    else if (m.type === 'reached') { S.plan = null; S.state = 'reached'; save(); ui.all() }
    else if (m.type === 'fail') { if (m.error) console.error('[Goal Planner]', m.error); if (S.plan) S.state = 'ready'; else { S.state = 'fail'; S.info = m } ui.all() }
  }
  /* moves on while the current block is finished; returns the number of finished blocks */
  function advance(refine = true) {
    const p = S.plan; if (!p) return 0; let n = 0; const st = G.stock()
    for (; p.ptr < p.blocks.length; p.ptr++, n++) { const b = p.blocks[p.ptr]; if (!p.base) p.base = G.baseline(b); if (!G.progress(b, p.base, st).done) break; p.base = null }
    if (n) { S.done += refine ? n : 0; if (refine) { save(); calculate(false) } } return n
  }
  const act = {
    add(g) { S.goals.push(g); save(); ui.all() }, remove(n) { S.goals.splice(n, 1); act.end() },
    plan() { if (S.goals.length) calculate(true) }, replan() { S.plan ? calculate(false) : calculate(true) },
    end() { id++; if (S.state === 'work') start(); S.plan = null; S.state = 'idle'; save(); ui.all() },
    skip() { const p = S.plan; if (p && p.ptr < p.blocks.length - 1) { p.ptr++; p.base = null; S.done++; advance(false); save(); ui.all() } },
  }

  ctx.onCharacterLoaded(() => { slot = typeof currentCharacter === 'number' ? currentCharacter : 0; X.setLanguage(get('lang', 'auto')) })
  ctx.onInterfaceReady(async () => {
    const active = load(); ui = createUI({ S, G, X, act, showBar: () => get('bar', true) !== false }); start(); ui.all(); await ready
    if (S.plan) { S.first = S.plan.seconds; advance(false); S.plan.ptr < S.plan.blocks.length || active ? calculate(false) : act.end() } else if (active && S.goals.length) calculate(true); else { S.state = 'idle'; ui.all() }
    let last = 0
    setInterval(() => { if (!S.plan || document.hidden && Date.now() - last < 5000) return; last = Date.now(); if (!advance()) ui.tick() }, 1000)
  })
  ctx.api({ state: () => S, act })
}
