/* The screen: a page of its own (goals, current step, all further steps) and a bar on every other page. Pictures come from the game. */
export function createUI({ S, G, X, A, act, farm, town, showBar, guide }) {
  const { t, num, dur, clock } = X, { SHARED, serves, told, times, split, runs, chapters } = A
  const h = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; for (const k of kids.flat(9)) if (k !== null && k !== undefined && k !== false) e.append(k); return e }
  const img = (src, cls = 'gp-i', title) => { const e = h('img', cls); e.src = src; e.alt = title || ''; if (title) e.title = title; return e }
  const btn = (txt, cls, f) => { const b = h('button', `btn btn-sm ${cls}`, txt); b.type = 'button'; b.addEventListener('click', f); return b }
  const page = h('div', 'content d-none'); page.id = 'goal-planner-container'; const bar = h('div', 'gp-bar d-none'); bar.setAttribute('role', 'button'); bar.tabIndex = 0
  const main = document.getElementById('main-container'), head = document.getElementById('page-header'); main.append(page)
  const toPage = () => { G.open('goalPlanner:Planner'); drawBar() }; bar.addEventListener('click', toPage); bar.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === bar) toPage() })
  const E = { goals: h('div', 'gp-box'), status: h('div', 'gp-status'), now: h('div'), next: h('div'), town: h('div'), notes: h('details', 'gp-notes') }; page.append(h('div', 'gp-page', E.goals, E.status, E.now, E.next, E.town, E.notes))
  let form = { t: 'level' }, shown = false, first = true, sure = 0, marks = [], all = false, open = new Set(), live = {}

  /* ---- words for goals and blocks */
  const goalLook = (g) => {
    switch (g.t) {
      case 'level': { const s = G.skill(g.skill); return [s.media, `${s.name} ${t('level')} ${g.level}`] } case 'item': { const i = G.item(g.item); return [i.media, `${num(g.qty)}× ${i.name}`] } case 'gp': return [G.GP(), `${num(g.qty)} GP`]
      case 'mastery': { const a = G.action(g.skill, g.action); return [a.media, `${a.name}: Mastery ${g.level}`] } case 'dungeon': { const d = G.dungeon(g.dungeon); return [d.media, `${d.name}${g.qty > 1 ? ` ${num(g.qty)}×` : ''}`] }
      case 'own': { const u = G.upgrade(g.key); return [u.media, upName(u)] } case 'all': return [G.pic('assets/media/main/completion_log.png'), `${t('t_all')} ${g.level}${g.mastery ? ` ${t('withMastery')}` : ''}`]
      case 'pool': { const s = G.skill(g.skill); return [s.media, `${s.name}: ${t('t_pool')} ${num(g.pct)} %`] }
      case 'task': { const k = G.openTask(g); return [G.skill('melvorD:Township').media, k ? `${taskKind(k)}: ${G.parts(k.task).map(partText).join(', ')}` : t('taskGone')] }
    } return ['', '?']
  }
  const taskKind = (k) => k.casual ? t('casual') : k.cat.name, partText = (p) => p.kind === 'xp' ? `${num(p.need)} ${p.obj.name} XP` : p.kind === 'kills' ? t('kill', { n: num(p.need), s: p.obj.name }) + (p.items ? t('wearing', { x: p.items.map((i) => i.name).join(', ') }) : '') : p.kind === 'item' ? `${num(p.need)}× ${p.obj.name}${p.stay ? ` (${t('stays')})` : ''}` : t('taskOther')
  const upName = (u) => u.kind === 'task' ? u.job ? `${taskKind(u.job)}: ${G.parts(u.job.task).map(partText).join(', ')}` : t('taskGone') : u.kind === 'astro' ? `${u.name}: ${u.star === 'u' ? t('unique') : t('star')} ${u.n}, ${t('rank')} ${u.rank}` : u.name
  /* why a goal is out of reach: what is missing for what, and where the last thing comes from in this game */
  const never = (l) => {
    const nm = ([k, id]) => k === 'item' ? id === 'skill:melvorD:Township' ? 'Township' : itemName(id) : k === 'skill' ? G.skill(id).name : k === 'own' ? upName(G.upgrade(id)) : k === 'mastery' ? `Mastery (${id.split(':')[1].replace(/_/g, ' ')})` : id.split(':').pop().replace(/_/g, ' '), end = l[l.length - 1], o = G.origin(...end)
    return h('span', '', l.slice(1).map((x, n) => t('needs', { x: nm(l[n]), y: nm(x) })).join(' '), l.length > 1 ? ' ' : '', t(`n_${o}`, { x: nm(end) }))
  }
  const verb = (b, l) => b.k === 'buy' ? (l.up ? { shop: t('buy'), agi: t('build'), pillar: t('build'), astro: t('buy'), task: t('handOver') }[l.up.kind] : t('buy')) : b.kind === 'course' ? '' : b.kind === 'combat' ? t(b.dungeon ? 'dungeon' : 'fight') : l.skill
  const name = (b, l) => b.k !== 'buy' ? (b.kind === 'course' ? t('course') : l.name) : b.slots ? t(Math.round(b.qty) === 1 ? 'slots1' : 'slots', { n: num(b.qty) }) : b.raze !== undefined ? t('raze', { n: b.raze + 1 }) : b.own ? upName(l.up) + (b.own.length > 1 ? ` (+${b.own.length - 1})` : '') : b.charges ? `${l.name} (${num(b.qty)} ${t('charges')})` : `${num(Math.ceil(b.qty))}× ${l.name}`
  const label = (b, l) => { const v = verb(b, l), n = name(b, l); return b.k === 'buy' ? (l.up && l.up.kind === 'task' ? `${v}: ${n}` : `${n}`) : v && v !== n ? `${v}: ${n}` : n }
  /* seeds and herbs that a step fetches only for the plots or the potions: nothing else in the plan says what for */
  const forPlots = (b) => { const c = b.cond; return farm.list() && c && c.t === 'item' && !S.goals.some((g) => g.t === 'item' && g.item === c.item) && G.seed(c.item) }
  const cond = (b) => (forPlots(b) ? t('c_plots', { x: until(b) }) : until(b))
  const until = (b) => {
    const c = b.cond; if (b.slots) return t('c_slots', { n: num(G.places(b.slots)) }); if (!c) return b.gp >= 1 ? `${num(b.gp)} GP` : ''; switch (c.t) {
      case 'xp': return t('c_xp', { s: G.skill(c.skill).name, n: c.level }); case 'item': return t(c.item.startsWith('cleared:') ? 'c_clear' : c.item.startsWith('kills:') ? 'c_kills' : 'c_item', { n: num(c.qty), s: itemName(c.item) }); case 'gp': return t('c_gp', { n: num(c.qty) }); case 'mastery': return G.feeds(b) ? t('c_feed', { n: c.level, s: (G.action(c.skill, c.action) || { name: c.action.split(':').pop() }).name }) : t('c_mastery', { n: c.level })
      case 'marks': return t(c.qty === 1 ? 'c_mark' : 'c_marks', { n: num(c.qty), s: (game.summoning.actions.getObjectByID(c.mark) || { name: c.mark.split(':').pop() }).name }); case 'fill': return t('c_fill', { s: G.skill(c.skill).name, n: num(Math.round(1000 * c.xp / G.poolXP({ skill: c.skill, pct: 100 })) / 10) }); case 'pool': return c.rest >= 1 ? t('c_rest', { n: num(Math.round(c.rest)), s: G.skill(c.skill).name }) : t('c_pool')
    } return t('c_time', { x: dur(b.dt) })
  }
  const itemName = (id) => id.startsWith('kills:') ? t('killed', { s: (G.monster(id.slice(6)) || { name: id }).name }) + (id.includes('@') ? t('wearing', { x: itemName(id.split('@')[1]) }) : '') : id === 'currency:SlayerCoins' ? game.slayerCoins.name : id.startsWith('cleared:') ? G.dungeon(id.slice(8)).name : id === 'currency:PrayerPoints' ? 'Prayer Points' : id.startsWith('pet:') ? (game.pets.getObjectByID(id.slice(4)) || { name: id }).name : id.startsWith('tasks:') ? 'Slayer Tasks' : (G.item(id) || G.bought(id) || G.chest(id) || { name: id.split(':').pop() }).name
  const itemPic = (id) => id.startsWith('kills:') ? (G.monster(id.slice(6)) || { media: G.pic('assets/media/main/question.png') }).media : id === 'currency:SlayerCoins' ? game.slayerCoins.media : id.startsWith('cleared:') ? G.dungeon(id.slice(8)).media : (G.item(id) || G.bought(id) || G.chest(id) || (id.startsWith('pet:') && game.pets.getObjectByID(id.slice(4))) || { media: G.pic('assets/media/main/question.png') }).media
  const chips = (l, max = 24) => [l.slice(0, max).map(([id, q]) => h('span', 'gp-chip', img(itemPic(id), 'gp-i-s'), q ? `${num(q)}× ` : '', itemName(id))), l.length > max ? h('span', 'gp-dim', t('more', { n: l.length - max })) : null]
  /* herbs: what is there, what grows, what the plots still have to bring */
  const grown = (l) => l.map(([i, q]) => { const o = farm.outlook(i, q), s = [t('h_have', { n: num(Math.floor(o.have)), i: itemName(i) })]; if (o.grows >= 1) s.push(t('h_grows', { n: num(Math.round(o.grows)) })); if (o.miss >= 1) s.push(t('h_miss', { n: num(Math.ceil(o.miss)) }) + (o.s < Infinity && o.s > 0 ? t('h_time', { x: dur(o.s) }) : '')); if (o.miss >= 1 && o.level) s.push(t('h_level', { n: o.level })); if (o.more > 0) s.push(t('h_seeds', { n: num(o.more), i: itemName(o.seed) })); return h('div', 'gp-hint', s.join(', ') + '.') })
  function details(b, live_) {
    const r = [], row = (k, ...v) => { if (v.flat(9).filter(Boolean).length) r.push(h('div', 'gp-row', h('span', 'gp-k', t(k)), h('span', 'gp-v', ...v))) }, ids = (l) => chips((l || []).map((i) => [i, 0]))
    if (b.k === 'buy') row('d_cost', b.gp >= 1 && h('span', 'gp-chip', img(G.GP(), 'gp-i-s'), num(b.gp)), chips((b.cost || []).concat(b.herbs || []).filter((c) => c[1] > 0))); if (b.give || b.gain) row('d_give', b.gain >= 1 && h('span', 'gp-chip', img(G.GP(), 'gp-i-s'), num(b.gain)), chips(b.give || [])); if (b.sale) r.push(h('div', 'gp-hint', t('d_sale'))); if (b.item === 'melvorD:Clue_Chasers_Insignia') r.push(h('div', 'gp-hint', t('d_clue')))
    if (b.sets && b.tasks) row('d_kill', b.sets.filter((x, n) => b.sets.findIndex((y) => y.mon === x.mon) === n).slice(0, 40).map((x) => { const m = game.monsters.getObjectByID(x.mon); return m && h('span', 'gp-chip', img(m.media, 'gp-i-s'), m.name, x.long ? ` (${t('d_long')})` : '') }))
    if (b.turns) r.push(h('div', 'gp-hint', t('d_turns')))
    if (b.parts) { for (const x of b.parts) r.push(h('div', 'gp-part', h('b', '', t(`p_${x.phase}`)), h('span', 'gp-dim', dur(x.dt))), ...details({ ...x, k: 'part' })); r.push(h('div', 'gp-hint', t('p_hint'))) } else if (b.style) { const s = game.attackStyles.getObjectByID(b.style); if (s) row('d_style', s.name) } if ((b.spell || b.aurora || b.curse) && !b.parts) row('d_spell', [b.spell && game.attackSpells.getObjectByID(b.spell), G.aurora(b.aurora), G.curse(b.curse)].filter(Boolean).map((s) => h('span', 'gp-chip', img(s.media, 'gp-i-s'), s.name)))
    if (b.parts) b = { ...b, gear: null, pot: null, tabs: null, cons: null, passive: null, prayers: null, food: null, spell: null }
    const later = b.late || [], spare = G.spare(b.gear || [], b.passive); row('d_gear', ids((b.gear || []).filter((i) => i !== b.passive && !later.includes(i) && !spare.includes(i)))); if (spare.length) row('d_spare', ids(spare)); row('d_late', ids((b.gear || []).filter((i) => i !== b.passive && later.includes(i)))); if (b.passive) row('d_pass', ids([b.passive])); if (b.pot) row('d_pot', ids([b.pot])); if (b.ward) row('d_ward', ids([b.ward])); if (b.side && b.side.length) row('d_side', b.side.map((i) => G.action(b.skill, i)).filter(Boolean).map((a) => h('span', 'gp-chip', img(a.media, 'gp-i-s'), a.name))); if (b.bf) { const f = G.bonfire(b); if (f) row('d_fire', ids([f.log.id]), b.bf === 3 && h('span', 'gp-dim', t('d_free'))) } row('d_tabs', ids(b.tabs)); row('d_cons', ids(b.cons)); if (b.prayers && b.prayers.length) row('d_prayers', b.prayers.map((p) => game.prayers.getObjectByID(p)).filter(Boolean).map((p) => h('span', 'gp-chip', img(p.media, 'gp-i-s'), p.name)))
    row('d_food', ids(b.food)); if (b.task) row('d_task', t('yes')); row('d_mats', chips(b.mats || [])); row('d_needs', chips((b.needs || []).filter((n) => !(b.mats || []).some((m) => m[0] === n[0]) && n[0] !== b.pot))); const hs = G.herbs(b); row('d_herbs', chips(hs)); if (hs.length) r.push(...grown(hs)); r.push(...(b.needs || []).filter((z) => farm.share(z[0]) > 0).map(([i]) => h('div', 'gp-hint', t('h_plan', { i: itemName(i), n: num(farm.share(i)) })))); const sells = goes(b); if (sells.length) row('d_sell', chips(sells, 12), sells.some((z) => !G.useless(z[0])) && h('span', 'gp-dim', t('d_new')))
    if (b.spend && b.spend.length) row('d_spend', b.spend.slice(0, 12).map(([id, L]) => { const a = G.action(b.skill, id); return a && h('span', 'gp-chip', img(a.media, 'gp-i-s'), `${a.name} ${L}`) }), b.spend.length > 12 && h('span', 'gp-dim', t('more', { n: b.spend.length - 12 })))
    if (G.feeds(b)) r.push(h('div', 'gp-hint', img(G.pic('assets/media/main/mastery_pool.png'), 'gp-i-s'), ' ', t('d_feed', { s: (G.action(b.cond.skill, b.cond.action) || { name: '?' }).name })))
    else if (b.pool) r.push(h('div', 'gp-hint', img(G.pic('assets/media/main/mastery_pool.png'), 'gp-i-s'), ' ', t('d_pool')))
    if (b.sets && !b.tasks) { const seen = new Set(); row('d_outs', b.sets.filter((x) => { const k = x.mon + x.at; return !seen.has(k) && seen.add(k) }).map((z) => { const x = game.monsters.getObjectByID(z.mon), s = game.attackStyles.getObjectByID(z.style); return x && h('div', '', h('b', '', `${x.name}${z.at ? ` (${z.at})` : ''}${s ? `, ${s.name}` : ''}: `), ids(z.gear)) })) }
    if (b.outs) row('d_outs', b.outs.map(([m, l]) => { const x = game.monsters.getObjectByID(m); return x && h('div', '', h('b', '', `${x.name}: `), ids(l)) }))
    for (const [k, on] of [['d_easy', b.easy && (b.pot || (b.tabs || []).length)], ['d_plain', b.plain && game.settings.enablePerfectCooking], ['d_combo', b.combo]]) if (on) r.push(h('div', 'gp-hint', t(k)))
    if (b.luck && b.luck.length) row('d_luck', b.luck.map((i) => game.summoning.actions.getObjectByID(i)).filter(Boolean).map((a) => h('span', 'gp-chip', img(a.media, 'gp-i-s'), t('mark1', { x: a.name }))))
    if (b.flee) r.push(h('div', 'gp-hint', t('d_flee', { x: b.flee })))
    if (b.k === 'do' && b.n >= 1 && !live_) r.push(h('div', 'gp-dim', t(b.dungeon ? 'd_runs' : b.kind === 'combat' ? 'd_kills' : 'd_acts', { n: num(Math.round(b.n)) }))); return r
  }
  /* what a step sells first. The planner counts in means, so for the running step only what is really there and may go is named, and never the last piece with a bonus, in the next step as well */
  const goes = (b) => { const n = S.plan ? S.plan.blocks.indexOf(b) - S.plan.ptr : 9, st = n < 2 && S.meta && G.stock(); return (b.sells || []).filter(([i]) => !G.seed(i)).map(([i, q]) => [i, st && (!n || G.keeps(i)) ? Math.min(q, Math.floor(G.free(i, st.get(i) || 0) + 1e-6)) : q]).filter((z) => z[1] > 0) }
  /* the same action as in the step before: what is different this time */
  const apart = (b) => {
    const l = S.plan.blocks, a = l[l.indexOf(b) - 1]; if (!a || b.k !== 'do' || a.k !== 'do' || a.act !== b.act || a.kind !== b.kind || b.kind === 'course' || (a.mon || a.dungeon) !== (b.mon || b.dungeon)) return null
    const f = (x) => (x || []).slice().sort().join(), o = [['d_gear', f(a.gear) !== f(b.gear) || (a.passive || '') !== (b.passive || '')], ['d_pot', (a.pot || '') !== (b.pot || '')], ['d_tabs', f(a.tabs) !== f(b.tabs)], ['d_cons', f(a.cons) !== f(b.cons)], ['d_prayers', f(a.prayers) !== f(b.prayers)], ['d_style', (a.style || '') !== (b.style || '')], ['d_spell', [a.spell, a.aurora, a.curse].join() !== [b.spell, b.aurora, b.curse].join()], ['d_side', f(a.side) !== f(b.side)], ['d_food', f(a.food) !== f(b.food)]].filter((x) => x[1]).map((x) => t(x[0]))
    return h('span', 'gp-dim', o.length ? t('apart', { x: o.join(', ') }) : t(b.money && !a.money ? 'apartGP' : a.money && !b.money ? 'apartKeep' : 'apartGoal'))
  }
  const icon = (b, l, cls = '') => h('span', `gp-pic ${cls}`, img(l.media, 'gp-pic-m', l.name), l.badge && img(l.badge, 'gp-pic-b'))

  /* ---- goals */
  const box = { head: h('div'), form: h('div'), list: h('div') }; E.goals.append(box.head, box.form, box.list)
  /* the form keeps its place, its search text and what was chosen last: only the head and the list below are drawn again when goals or plan change */
  function goals() {
    if (first && S.meta && S.state !== 'loading') { first = false; if (!S.goals.length) { shown = true; drawForm() } } const busy = S.state === 'loading', st = S.meta && G.stock(), n = S.goals.length, pl = S.plan, ends = n > 1 && S.meta && pl && pl.blocks[pl.ptr] ? times(pl.ends, pl.list, split(S.goals, S.meta.allSkills || [], G.plain)) : new Map()
    box.head.replaceChildren(h('div', 'gp-h', h('h3', '', t('goals') + (n > 1 ? ` (${num(n)})` : '')), h('div', 'gp-btns', S.meta && btn(t(shown ? 'close' : 'addGoal'), shown ? 'btn-info' : 'btn-secondary', () => toggle(!shown)), n > 1 && !busy && btn(t(Date.now() - sure < 4000 ? 'sure' : 'clear'), Date.now() - sure < 4000 ? 'btn-danger' : 'btn-dark', () => { if (Date.now() - sure < 4000) { sure = 0; act.clear() } else { sure = Date.now(); goals(); setTimeout(goals, 4100) } }), n > 0 && !busy && (S.plan || S.state === 'work' ? [btn(t('replan'), 'btn-secondary', act.replan), btn(t('stop'), 'btn-danger', act.end)] : btn(t('plan'), 'btn-success', () => { toggle(false); act.plan() })))))
    box.list.replaceChildren(...(!n ? [h('p', 'gp-dim mb-0', busy ? t('loading') : t('noGoal'))] : [h('div', 'gp-goals', S.goals.map((g, k) => { const [m, s] = goalLook(g), [a, b] = st ? G.goalPart(g, st) : [0, 1], x = h('button', 'gp-x', '×'); x.type = 'button'; x.title = t('remove'); x.setAttribute('aria-label', `${t('remove')}: ${s}`); x.addEventListener('click', () => act.remove(k)); return h('div', 'gp-goal', img(m, 'gp-i-l'), h('div', 'gp-goal-t', h('b', '', s), meter(a / b), ends.has(k) && h('span', 'gp-dim', ((q) => (q > 0 ? t('in', { x: dur(q) }) : ''))(a < b ? ends.get(k) - pl.blocks[pl.ptr].t : 0))), x) })), n > 1 && h('p', 'gp-dim mb-0', t('several'))].filter(Boolean)))
    if (shown && form.t === 'task') drawForm(); else for (const f of marks) f()
  }
  const toggle = (on) => { shown = on; drawForm(); goals() }
  function drawForm() { marks = []; if (!shown) { box.form.replaceChildren(); return } let f; try { f = formView() } catch (e) { console.error('[Goal Planner]', e); marks = []; form = { t: 'level' }; f = formView() } box.form.replaceChildren(f) }
  const meter = (p, cls = '') => { const i = h('i'), e = h('div', `gp-meter ${cls}`, i); i.style.width = `${100 * Math.max(0, Math.min(1, p))}%`; return e }
  const sel = (l, v, f) => { const s = h('select', 'form-control form-control-sm'); for (const [k, x] of l) { const o = h('option', '', x); o.value = k; s.append(o) } s.value = v; s.addEventListener('change', () => f(s.value)); return s }
  const inp = (v, max, f) => { const i = h('input', 'form-control form-control-sm'); i.type = 'number'; i.min = 1; i.max = max; i.value = v; i.addEventListener('input', () => f(Math.max(1, Math.min(max, Math.floor(+i.value || 1))))); return i }
  /* of: the runs from now on that were asked for, the goal itself counts all runs ever made */
  /* the same goal but for its number (level, quantity, percent): it is in the list at most once */
  const size = (g) => g.of ?? g.level ?? g.qty ?? g.pct, same = (g) => S.goals.findIndex((x) => x.t === g.t && ['skill', 'action', 'item', 'dungeon', 'key'].every((k) => x[k] === g[k]) && !!x.mastery === !!g.mastery)
  const pick = (g) => { const n = same(g); if (n < 0) act.add(g); else if (size(S.goals[n]) === size(g)) act.remove(n); else act.put(n, g) }
  /* pictures to choose from, l = [[key, name, media]]: one click adds the goal, another one takes it away, and all that are shown can be added at once. With the number of the form changed, a click gives the goal the new number */
  function tiles(l, goal, field) {
    const MOST = 60, long = l.length > 16, q = h('input', 'form-control form-control-sm'), res = h('div', 'gp-res'), every = h('div', 'gp-every'), out = h('div', 'gp-pick', h('div', 'gp-pick-h', field, long && q, every), res); q.type = 'text'; q.placeholder = t('search'); q.value = form.find?.[form.t] || ''; let hit = [], seen = []
    const draw = () => { const w = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean); hit = long ? l.filter((x) => w.every((y) => x[1].toLowerCase().includes(y))) : l; seen = hit.slice(0, MOST).map((x) => { const no = h('span', 'gp-dim'), b = h('button', 'gp-opt', img(x[2](), 'gp-i'), h('span', 'gp-opt-t', x[1]), no); b.type = 'button'; b.addEventListener('click', () => pick(goal(x[0]))); return [x[0], b, no] }); res.replaceChildren(...seen.map((x) => x[1]), ...(hit.length > MOST ? [h('span', 'gp-dim', t('more', { n: num(hit.length - MOST) }))] : hit.length ? [] : [h('span', 'gp-dim', t('noHit'))])); mark() }
    const mark = () => { for (const [k, b, no] of seen) { const n = same(goal(k)); b.classList.toggle('gp-on', n >= 0); b.setAttribute('aria-pressed', n >= 0); no.textContent = n < 0 ? '' : S.goals[n].t === 'own' ? '✓' : `✓ ${num(size(S.goals[n]))}` } const open_ = hit.length <= MOST ? hit.filter((x) => same(goal(x[0])) < 0) : []; every.replaceChildren(...(open_.length > 1 ? [btn(t('addAll', { n: open_.length }), 'btn-secondary', () => act.add(...open_.map((x) => goal(x[0]))))] : [])) }
    q.addEventListener('input', () => { (form.find ||= {})[form.t] = q.value; draw() }); marks.push(mark); draw(); return out
  }
  /* skills as buttons with their pictures */
  const skillRow = (l, cur, f) => h('div', 'gp-skills', l.map(([s, n]) => { const b = h('button', `gp-opt${s === cur ? ' gp-cur' : ''}`, img(G.skill(s).media, 'gp-i'), n); b.type = 'button'; b.setAttribute('aria-pressed', s === cur); b.addEventListener('click', () => f(s)); return b }))
  /* open tasks of the town by kind: what is asked for, how far it is, and a button of its own for each */
  function taskList(f, up) {
    const l = G.tasks(), kind = (k) => k.casual ? 'casual' : k.cat.id, kinds = new Map(); for (const k of l) { const q = kinds.get(kind(k)) || [taskKind(k), 0]; q[1]++; kinds.set(kind(k), q) } if (!l.length) return h('p', 'gp-dim', t('noTasks'))
    if (!kinds.has(f.kind)) f.kind = [...kinds.keys()][0]; const st = G.stock(), has = (k) => S.goals.some((g) => g.t === 'task' && !g.done && g.task === k.id && !!g.casual === k.casual), goal = (k) => ({ t: 'task', task: k.id, casual: k.casual })
    if (f.asked !== f.kind) { f.asked = f.kind; act.ask(l.filter((k) => kind(k) === f.kind).flatMap((k) => G.parts(k.task, st)).filter((p) => p.kind === 'item' && p.can).map((p) => [p.id, p.all])) } const lack = S.lack || {}      // the planner looks which items are out of reach
    const rows = l.filter((k) => kind(k) === f.kind).map((k) => [k, G.parts(k.task, st)]), why = (l) => l.filter((p) => (!p.can || lack[p.id]) && p.have < p.need).map((p) => p.can ? never(lack[p.id]) : p.once ? t('onePart', { x: p.obj.name }) : t('noPart', { x: p.obj.name }))[0], can = rows.filter(([k, l]) => !why(l) && !has(k))
    return [h('label', 'gp-f', h('span', '', t('t_task')), sel([...kinds].map(([k, [n, q]]) => [k, `${n} (${q})`]), f.kind, (v) => up({ kind: v }))), can.length > 1 ? btn(t('addAll', { n: can.length }), 'btn-secondary', () => act.add(...can.map(([k]) => goal(k)))) : null,
      h('div', 'gp-tasks', rows.map(([k, l]) => { const no = why(l), b = has(k) ? h('span', 'gp-dim', t('added')) : no ? h('span', 'gp-dim', no) : btn(t('add'), 'btn-success', () => act.add(goal(k)))
        return h('div', 'gp-task', h('div', 'gp-task-t', l.map((p) => h('div', '', p.obj.media ? img(p.obj.media, 'gp-i-s') : null, `${partText(p)} `, h('span', 'gp-dim', `(${num(Math.min(p.have, p.need))})`)))), b) }))]
  }
  function formView() {
    const f = form, M = S.meta, up = (o) => { Object.assign(form, o); drawForm() }, fld = (k, e) => h('label', 'gp-f', h('span', '', k), e), out = [], named = (l) => l.filter((s) => s && G.skill(s)).map((s) => [s, G.skill(s).name]).sort((a, b) => a[1].localeCompare(b[1])), pics = (l) => l.map(([s, n]) => [s, n, () => G.skill(s).media]), deep = () => named([...new Set(M.mids.map((m) => m[1]))]); let ok = null
    const again = () => { for (const x of marks) x() }, lev = () => fld(t('level'), inp(f.level ||= 99, 99, (v) => { f.level = v; again() }))
    switch (f.t) {
      case 'level': out.push(tiles(pics(named(M.skills.filter((s, n) => M.levels[n] > 1 && s !== 'melvorD:Farming'))), (k) => ({ t: 'level', skill: k, level: f.level }), lev())); break
      case 'item': { const q = fld(`${t('qty')} (${t('total')})`, inp(f.qty ||= 1, 1e12, (v) => { f.qty = v; again() })); out.push(tiles(M.items.map((i) => G.item(i)).filter(Boolean).map((i) => [i.id, i.name, () => i.media]).sort((a, b) => a[1].localeCompare(b[1])), (k) => ({ t: 'item', item: k, qty: f.qty }), q)); break }
      case 'gp': out.push(fld('GP', inp(f.gp ||= 1000000, 1e13, (v) => { f.gp = v }))); ok = () => ({ t: 'gp', qty: f.gp }); break
      case 'mastery': { const ms = deep(); if (!ms.some((m) => m[0] === f.ms)) f.ms = 'melvorD:Woodcutting'; out.push(skillRow(ms, f.ms, (v) => up({ ms: v, find: null })), tiles(M.mids.filter((m) => m[1] === f.ms).map(([i]) => G.action(f.ms, i)).filter(Boolean).map((a) => [a.id, a.name, () => a.media]), (k) => ({ t: 'mastery', skill: f.ms, action: k, level: f.level }), lev())); break }
      case 'pool': { const ms = deep(), top = Math.max(...ms.map((m) => G.poolTop(m[0])).filter((x) => x > 0)); f.pct = Math.min(top, f.pct || 95); out.push(tiles(pics(ms), (k) => ({ t: 'pool', skill: k, pct: Math.min(f.pct, G.poolTop(k) || 100) }), fld(t('percent', { n: num(top) }), inp(f.pct, top, (v) => { f.pct = v; again() })))); break }
      case 'task': out.push(taskList(f, up)); break
      case 'dungeon': f.runs ||= 1; out.push(tiles(G.runs().map((d) => [d.id, `${d.name}${G.clears(d.id) ? ` (${num(G.clears(d.id))}×)` : ''}`, () => d.media]), (k) => ({ t: 'dungeon', dungeon: k, qty: G.clears(k) + f.runs, of: f.runs }), fld(t('times'), inp(f.runs, 1e5, (v) => { f.runs = v; again() })))); break
      case 'own': out.push(tiles(M.boosts.filter((b) => b[1] !== 'auto' && (b[2] || b[1] === 'astro')).map((b) => [b[0], G.upgrade(b[0])]).filter(([, u]) => u.obj).map(([k, u]) => [k, upName(u), () => u.media]), (k) => ({ t: 'own', key: k }))); break
      case 'all': { const c = h('input'); c.type = 'checkbox'; c.checked = !!f.mastery; c.addEventListener('change', () => up({ mastery: c.checked, ...(c.checked ? { level: 99 } : {}) })); out.push(lev(), h('label', 'gp-f gp-f-c', c, h('span', '', t('withMastery')))); ok = () => ({ t: 'all', level: f.mastery ? 99 : f.level, mastery: !!f.mastery }); break }
    }
    const add = ok && btn(t('add'), 'btn-success', () => { const g = ok(), n = S.goals.findIndex((x) => x.t === g.t); n < 0 ? act.add(g) : act.put(n, g) })
    return h('div', 'gp-form', h('div', 'gp-tabs', X.KINDS.map((k) => btn(t(`t_${k}`), f.t === k ? 'btn-info' : 'btn-dark', () => up({ t: k })))), ok || f.t === 'task' ? null : h('p', 'gp-dim', t('pickHint')), h('div', 'gp-fields', out), add && h('div', 'gp-btns', add))
  }

  /* ---- calculation */
  /* S.heard: last sign of the search. It works in pieces of a few seconds with a rest after each, so a longer silence means that it does not run */
  function search(i) {
    const now = Date.now(), again = dur(Math.max(1, (S.began + act.every - now) / 1000)); if (!i.on) return [t('calcDone')]
    return now - S.heard < 45000 ? [t('calcOn'), ' ', t('calcFound', { x: dur(Math.max(1, (now - S.better) / 1000)) }), ' ', t('calcAgain', { x: again })] : [t('calcRest', { x: again })]
  }
  function status() {
    const p = S.meta && S.plan, i = S.info, l = []; if (S.state === 'work') l.push(h('span', 'spinner-border spinner-border-sm text-info mr-2'), p ? t('calcMore', { x: dur(i.elapsed || 0), y: dur(S.budget || 0) }) : t('calcFirst') + (i.tries > 1 ? ` (${i.tries})` : ''))
    else if (S.state === 'ready' && p) l.push(...search(i), ' ', t('noProof')); if (p && S.first > p.seconds * 1.005 && !S.done) l.push(` ${t('better', { x: dur(S.first - p.seconds) })}.`)
    if (S.state === 'reached') l.push(h('div', 'gp-box gp-good', img(G.pic('assets/media/main/completion_log.png'), 'gp-i-l'), h('div', '', h('b', '', t('reached')), h('div', '', t('reachedText')), S.goals.some((g) => g.t === 'task' && G.openTask(g)) ? h('div', '', t('handIn')) : null)))
    if (S.state === 'fail') l.push(h('div', 'gp-box gp-bad', h('b', '', t('fail')), h('div', '', i.kind === 'never' ? i.most > 0 && i.chain.length === 1 && i.chain[0][0] === 'item' ? t('failMost', { n: num(i.most), x: itemName(i.chain[0][1]) }) : never(i.chain) : i.kind === 'potion' ? t('failPotion', { x: itemName(i.what), y: itemName(i.now) }) : i.kind === 'unknown' ? t('unknown', { x: i.what }) : i.what && i.kind === 'item' ? t('failItem', { x: itemName(i.what) }) : t('failOther'))))
    E.status.replaceChildren(...l)
  }
  const left = (p, part) => { const b = p.blocks[p.ptr]; return b ? p.seconds - b.t - b.dt * part : 0 }
  function state(b) {
    if (b.k === 'buy') { if (S.auto) return ['buy', t('s_does')]; const u = b.own && G.upgrade(b.own[0]); return ['buy', t(!u ? b.cost && b.cost.length && b.gp < 1 ? 's_make' : 's_buy' : u.kind === 'task' ? 's_hand' : u.kind === 'shop' ? 's_buy' : u.kind === 'astro' ? 's_star' : 's_build')] }
    const a = G.activity(b); return [a.state, a.state === 'idle' && S.auto ? t('s_starts') : a.state === 'other' ? t('s_other', { x: a.name }) : t(`s_${a.state}`)]
  }

  /* ---- working on its own */
  const autoText = () => S.why ? t(S.why.why, { x: S.why.x.b ? label(S.why.x.b, G.look(S.why.x.b)) : S.why.x.e || '', n: S.why.x.n, i: S.why.x.item && G.item(S.why.x.item) ? G.item(S.why.x.item).name : '' }) : S.auto ? (S.note ? t(S.note, { n: S.hold }) : t('a_on')) + (S.skip ? ` ${t('a_skip', { x: label(S.skip.b, G.look(S.skip.b)), y: t(S.skip.why, { x: S.skip.e || (S.skip.i && G.item(S.skip.i) || {}).name || '', n: S.skip.n }) })}` : '') : t('a_off')
  const autoBtn = (short) => btn(S.auto ? t('a_pause') : t(short ? 'a_go' : 'a_start'), S.auto ? 'btn-warning' : 'btn-success', (e) => { e.stopPropagation(); act.auto() })
  function autoRow() { live.auto = h('span', S.why ? 'gp-warn' : 'gp-dim'); live.auto.textContent = autoText(); return h('div', 'gp-auto', autoBtn(), live.auto) }

  /* ---- current step and all further ones */
  function now() {
    const p = S.meta && S.plan, b = p && p.blocks[p.ptr]; live = {}; if (!b) { E.now.replaceChildren(); return }
    const l = G.look(b), aim = aimOf(p.ptr), part = h('div'), row = autoRow(), txt = h('span', 'gp-left'), dot = h('span', 'gp-dot'), stt = h('span'), tot = h('span'), at = h('span'); live = { b, part, txt, dot, stt, tot, at, auto: live.auto }
    E.now.replaceChildren(h('div', 'gp-box gp-now', h('div', 'gp-h', h('h3', '', t('now')), h('span', 'gp-dim', t('stepOf', { a: S.done + 1, b: S.done + p.blocks.length - p.ptr }))), row,
      h('div', 'gp-now-m', icon(b, l, 'gp-pic-l'), h('div', 'gp-now-t', h('div', 'gp-title', b.k === 'buy' && !(l.up && l.up.kind === 'task') ? `${verb(b, l)}: ${label(b, l)}` : label(b, l)), h('div', '', cond(b)), ((x) => x && h('div', 'gp-dim gp-for', x))(forStep(b)), aim && h('div', 'gp-aim gp-dim', t('forGoal'), ' ', img(aim[0], 'gp-i-s'), aim[1]), h('div', 'gp-state', dot, stt)), h('div', 'gp-btns', btn(t('open'), 'btn-info', () => G.open(l.page)), p.ptr < p.blocks.length - 1 && btn(t('skip'), 'btn-dark', act.skip))),
      part, txt, ...details(b, true), h('div', 'gp-sum', h('div', '', h('span', 'gp-dim', t('leftAll')), tot), h('div', '', h('span', 'gp-dim', t('doneAt')), at)))); tickNow()
  }
  /* how far a step is: the number of things, or the actions since it began */
  function reach(b, z) {
    if (z.what) { const c = z.what, i = c.item || ''; return t('have', { a: num(z.have), b: num(z.goal), x: c.t === 'gp' ? 'GP' : c.t === 'marks' ? t('marks') : i.startsWith('kills:') ? t('kills') : i.startsWith('cleared:') ? t('runs') : itemName(i) }) }
    return z.acts === undefined ? `${Math.floor(100 * z.part)} %` : t(b.dungeon ? 'r_runs' : b.kind === 'combat' ? 'r_kills' : 'r_acts', { a: num(z.acts), b: num(z.all) })
  }
  function tickNow() {
    const p = S.meta && S.plan, b = live.b; if (!b) return; const g = G.progress(b, p.base || (p.base = G.baseline(b))), [k, s] = state(b), w = left(p, g.part); live.dot.className = `gp-dot gp-${k}`; live.stt.textContent = s; live.auto.textContent = autoText()
    const z = G.shown(b, g); live.part.replaceChildren(meter(z.part, 'gp-meter-l')); live.txt.textContent = b.k === 'buy' ? '' : `${reach(b, z)}, ${t('left', { x: dur(b.dt * (1 - g.part)) })}`; live.tot.textContent = dur(w); live.at.textContent = clock(Date.now() + w * 1000)
  }
  /* the steps that follow each other for the same goal are one group that can be opened and closed. The order stays as it is done, so a goal can come more than once. The first group is open, and what the player opens or closes stays like that, also in a new plan: fold: {name of the goal and which of its groups in this plan: {open, all}} */
  let fold = new Map(), last = null
  const goalOf = (key) => { if (key === SHARED) return [G.pic('assets/media/main/completion_log.png'), t('shared'), SHARED]; const [n, s] = key.split(' '), g = S.goals[n], [m, x] = s ? goalLook({ t: 'level', skill: s, level: g.level }) : goalLook(g); return [m, x, `${JSON.stringify(g)} ${s || ''}`] }
  /* the goal that most of the time of some stretches goes to */
  const chief = (l, took) => { const m = new Map(); for (const r of l) m.set(r[0], (m.get(r[0]) || 0) + took(r)); return [...m].sort((a, b) => (a[0] === SHARED) - (b[0] === SHARED) || b[1] - a[1])[0][0] }
  function parts() {
    const p = S.plan, k = JSON.stringify(S.goals); if (!last || last.p !== p || last.k !== k) {
      const gs = split(S.goals, S.meta.allSkills || [], G.plain), why = S.goals.length ? told(p.blocks, serves(p.blocks, gs, G.xpFor, G.helps, forPlots), p.list, gs) : [], single = S.goals.length === 1 && S.goals[0].t !== 'all', keys = why.map((x) => single ? '0' : x[0]), took = (r) => { let q = 0; for (let i = r[1]; i < r[1] + r[2]; i++) q += p.blocks[i].dt; return q }, l = keys.length ? chapters(runs(keys), (i) => p.blocks[i].dt).map((c) => [chief(c, took), c[0][1], c.reduce((q, r) => q + r[2], 0), c]) : [], mixed = new Set(l.flatMap(([, i, n, c]) => new Set(c.map((r) => r[0])).size > 1 ? Array.from({ length: n }, (_, j) => i + j) : [])), nth = new Map(), o = { p, k, keys, why, mixed, took, ptr: p.ptr, old: !!last && last.p === p, l: l.map(([key, i, n, runs]) => { const id = goalOf(key)[2], c = nth.get(id) || 0; nth.set(id, c + 1); return { key, i, n, id, c, runs } }) }
      if (last) { const f = new Map(); for (const z of last.l) { const v = fold.get(`${z.id}#${z.c}`), c = z.c - last.l.filter((y) => y.id === z.id && y.i + y.n <= last.ptr).length; if (v && c >= 0) f.set(`${z.id}#${c}`, v) } fold = f } last = o
    } last.ptr = p.ptr; return last
  }
  const aimOf = (n) => { const z = S.goals.length > 1 || S.goals.some((g) => g.t === 'all') ? parts().keys[n] : undefined; return z === undefined || z === SHARED ? null : goalOf(z) }
  /* the other goals of a group, as small pictures */
  const pics = (l) => l.map(goalOf).slice(0, 8).map((x) => { const e = img(x[0], 'gp-i-s', x[1]); return e })
  /* what a group of steps reaches, as [picture, name]: how far its last step gets that works on the goal itself, otherwise the end of its last step. The same goal has many groups in a long plan, so each is named after its own milestone. null: it ends with the goal itself */
  const mile = (z) => {
    const p = S.plan, g = parts(), key = z.main; if (key !== SHARED && !g.keys.includes(key, z.i + z.n)) return null
    let at = -1; for (let j = z.i + z.n - 1, own = false; j >= z.i && !own; j--) if (g.keys[j] === key) { own = key !== SHARED && g.why[j][1] === undefined && p.blocks[j].k === 'do'; if (own || at < 0) at = j } const x = p.blocks[at], c = x.cond || {}, v = g.why[at][1], lv = () => goalLook({ t: 'level', skill: x.skill, level: Math.min(99, exp.xpToLevel(x.xp1 + 0.5)) }), gl = key !== SHARED && split(S.goals, S.meta.allSkills || [], G.plain).find((q) => q[0] === key && q[1].t === 'level' && q[1].skill === x.skill)
    if (gl && v === undefined && x.xp1 > 0 && !(c.t === 'xp' && c.skill !== x.skill)) return [...lv(), exp.xpToLevel(x.xp1 + 0.5) > gl[1].level]      // past the goal: the level is for other goals
    const y = x.k === 'do' && (x.money || c.t === 'gp') && p.blocks[v]; if (y && y.k === 'buy') { const q = G.look(y); return [q.media, t('m_gp', { x: label(y, q) })] }      // an amount says nothing, what it is for does
    if (x.k === 'do') switch (c.t) {
      case 'xp': return goalLook({ t: 'level', skill: c.skill, level: c.level }); case 'gp': return goalLook({ t: 'gp', qty: c.qty }); case 'fill': return goalLook({ t: 'pool', skill: c.skill, pct: Math.round(1000 * c.xp / G.poolXP({ skill: c.skill, pct: 100 })) / 10 })
      case 'item': return [itemPic(c.item), c.item.startsWith('cleared:') ? `${itemName(c.item)} ${num(c.qty)}×` : `${num(c.qty)}× ${itemName(c.item)}`]
      case 'mastery': if (G.action(c.skill, c.action)) return goalLook({ t: 'mastery', skill: c.skill, action: c.action, level: c.level }); break; case 'marks': { const m = game.summoning.actions.getObjectByID(c.mark); if (m) return [m.media, t(c.qty === 1 ? 'm_mark' : 'm_marks', { n: num(c.qty), s: m.name })] }
    }
    if (x.k === 'do' && x.skill && x.xp1 > 0 && x.kind !== 'course') return lv()
    const q = G.look(x); return [q.media, x.slots ? t('m_slots', { n: num(G.places(x.slots)) }) : x.k === 'buy' && !(q.up && q.up.kind === 'task') ? `${verb(x, q)}: ${label(x, q)}` : label(x, q)]
  }
  /* the later step that a step is made for, in words */
  /* a step can train Prayer beyond every goal, for a prayer that later fights use */
  const PRAYER = 'melvorD:Prayer', hymn = (b, i) => { const c = b.cond; if (i < 0 || !c || c.t !== 'xp' || c.skill !== PRAYER || !c.level || S.goals.some((g) => (g.t === 'all' || g.t === 'level' && g.skill === PRAYER) && g.level >= c.level)) return null; for (const x of S.plan.blocks.slice(i + 1)) for (const k of x.prayers || []) { const y = game.prayers.getObjectByID(k); if (y && y.level >= c.level) return y } return null }
  const forStep = (b) => { const y = hymn(b, S.plan.blocks.indexOf(b)); if (y) return t('forPrayer', { x: y.name }); const p = S.plan, i = p.blocks.indexOf(b), v = i < 0 || !S.goals.length ? undefined : parts().why[i]?.[1]; if (v === undefined) return i >= 0 && S.goals.length && parts().mixed.has(i) ? parts().keys[i] === SHARED ? t('forAll') : `${t('forX')} ${goalOf(parts().keys[i])[1]}` : ''; if (v === SHARED) return S.goals.length > 1 || S.goals[0].t === 'all' ? t('forAll') : ''; const x = p.blocks[v], q = G.look(x); return v <= p.ptr ? '' : t('forStep', { n: num(S.done + v - p.ptr + 1), x: x.k === 'buy' && !(q.up && q.up.kind === 'task') ? `${verb(x, q)}: ${label(x, q)}` : label(x, q) }) }
  function next() {
    const p = S.meta && S.plan; if (!p) { E.next.replaceChildren(); return } const from = p.ptr + 1, t0 = p.blocks[p.ptr] ? p.blocks[p.ptr].t : 0, g = parts(), split_ = new Set(g.keys.slice(p.ptr)).size > 1, box = h('div', 'gp-box'), hd = h('div', 'gp-h', h('h3', '', `${t('next')} (${num(p.blocks.length - from)})`))
    const list = (i, k, more, f) => { const l = rows(p.blocks.slice(i, i + k)), n = more ? l.length : Math.min(25, l.length); return [h('ol', 'gp-list', l.slice(0, n).map(([j, z]) => step(z, S.done + i - p.ptr + j + 1, t0))), n < l.length && btn(t('showAll', { n: num(k) }), 'btn-secondary', f)] }
    if (!split_) box.append(hd, ...(from < p.blocks.length ? list(from, p.blocks.length - from, all, () => { all = true; next() }).filter(Boolean) : [h('p', 'gp-dim mb-0', t('nothingNext'))]))
    else {
      const l = g.l.filter((z) => z.i + z.n > from).map((z) => { const i = Math.max(z.i, from); const left = z.runs.filter((r) => r[1] + r[2] > from), main = chief(left, g.took); return { ...z, i, n: z.i + z.n - i, main, also: [...new Set([...left.map((r) => r[0]), ...g.why.slice(i, z.i + z.n).flatMap((w) => w[2] || [])])].filter((x) => x !== main && x !== SHARED) } }), sets = [], every = btn('', 'btn-dark', () => { const o = !sets.every((x) => x.on()); for (const x of sets) x.set(o); name_() }), name_ = () => { every.textContent = t(sets.every((x) => x.on()) ? 'closeAll' : 'openAll') }
      const els = l.map((z, m) => {
        const goal = goalOf(z.main), way = ((m) => (m && m[1] !== goal[1] ? m : null))(mile(z)), [pic, nm] = way || goal, bs = p.blocks.slice(z.i, z.i + z.n), id = `${z.id}#${z.c}`, no = S.done + z.i - p.ptr + 1, st = () => fold.get(id) || {}, body = h('div', 'gp-group-b d-none'), b = h('button', 'gp-group-h', h('span', 'gp-caret'), img(pic, 'gp-pic'), h('span', 'gp-step-t', h('b', '', nm), (way || z.also.length > 0) && h('span', 'gp-dim gp-group-g', !way ? '' : z.main === SHARED || way[2] ? t('forAll') : [t('forX'), ' ', img(goal[0], 'gp-i-s'), goal[1]], z.also.length > 0 && [way ? ', ' : '', t('also'), ' ', pics(z.also)]), h('span', 'gp-dim', z.n > 1 ? t('gSteps', { a: num(no), b: num(no + z.n - 1), n: num(z.n) }) : `${t('gStep', { a: num(no) })}: ${((x, q) => `${x.k === 'buy' && !(q.up && q.up.kind === 'task') ? `${verb(x, q)}: ` : ''}${label(x, q)} ${cond(x)}`)(bs[0], G.look(bs[0]))}`)), h('span', 'gp-time', h('span', '', dur(bs.reduce((s, x) => s + x.dt, 0))), h('span', 'gp-dim', t('in', { x: dur(bs[0].t - t0) })))); b.type = 'button'
        const on = () => st().open ?? m === 0, fill = () => body.replaceChildren(...list(z.i, z.n, st().all, () => { fold.set(id, { ...st(), all: true }); fill() }).filter(Boolean)), show = () => { const o = on(); body.classList.toggle('d-none', !o); b.setAttribute('aria-expanded', o); if (o && !body.childNodes.length) fill() }, set = (o) => { fold.set(id, { ...st(), open: o }); show() }
        b.addEventListener('click', () => { set(!on()); name_() }); show(); sets.push({ on, set }); return h('div', 'gp-group', b, body)
      }); if (sets.length > 1) { name_(); hd.append(every) }
      /* goals that no step is made for: what they need comes in while other steps go on. old: the goals have changed, the plan has not yet */
      const st = G.stock(), used = new Set(g.keys.slice(p.ptr).map((k) => k.split(' ')[0])), by = g.old ? [] : S.goals.filter((x, n) => { if (used.has(`${n}`) || x.t === 'all') return false; const [a, b] = G.goalPart(x, st); return a < b }).map((x) => goalLook(x))
      box.append(hd, ...(l.length ? els : [h('p', 'gp-dim mb-0', t('nothingNext'))])); if (by.length) box.append(h('div', 'gp-along', h('span', 'gp-dim', t('along')), by.map(([m, x]) => h('span', 'gp-chip', img(m, 'gp-i-s'), x))))
    }
    E.next.replaceChildren(box)
  }
  /* what a step uses up besides its goods: the potion and the familiars, as pictures in the list */
  const aids = (b) => { const l = [b.pot, ...(b.tabs || [])].map((i) => i && G.item(i)).filter(Boolean); return l.length > 0 && h('span', 'gp-aids', l.map((i) => { const e = img(i.media, 'gp-i-s'); e.title = i.name; return e })) }
  /* steps in a row that make the same thing (the same tablets out of other goods) are one line: [[number of the first, its steps], ..] */
  const twins = (a, b) => a.k === 'do' && b.k === 'do' && a.kind !== 'combat' && !!a.product && a.product === b.product && a.skill === b.skill, rows = (l) => { const o = []; l.forEach((b, i) => { const z = o[o.length - 1]; if (z && twins(z[1][0], b)) z[1].push(b); else o.push([i, [b]]) }); return o }
  function step(z, no, t0) {
    const b = z[0], end = z[z.length - 1], l = G.look(b), many = z.length > 1, li = h('li', b.k === 'buy' ? 'gp-step gp-step-b' : 'gp-step'), body = h('div', 'gp-body d-none'), hd = h('button', 'gp-step-h', h('span', 'gp-no', many ? `${no}–${no + z.length - 1}` : no), icon(b, l), h('span', 'gp-step-t', h('b', '', b.k === 'buy' && !(l.up && l.up.kind === 'task') ? `${verb(b, l)}: ${label(b, l)}` : label(b, l)), h('span', 'gp-dim', cond(end)), ((x) => x && h('span', 'gp-dim gp-for', x))(forStep(end)), many ? h('span', 'gp-dim', t('inParts', { n: num(z.length) })) : apart(b)), aids(b), h('span', 'gp-time', h('span', '', b.k === 'buy' ? '' : dur(z.reduce((s, x) => s + x.dt, 0))), h('span', 'gp-dim', t('in', { x: dur(b.t - t0) })))); hd.type = 'button'; hd.setAttribute('aria-expanded', 'false')
    const id = `${b.g0}`, show = (o) => { body.classList.toggle('d-none', !o); hd.setAttribute('aria-expanded', o); if (o && !body.childNodes.length) { z.forEach((x, i) => body.append(...(many ? [h('div', 'gp-part', h('b', '', no + i), ' ', cond(x), ' · ', dur(x.dt))] : []), ...details(x))); body.append(btn(t('open'), 'btn-dark', () => G.open(l.page))) } }
    hd.addEventListener('click', () => { open.has(id) ? open.delete(id) : open.add(id); show(open.has(id)) }); if (open.has(id)) show(true); li.append(hd, body); return li
  }
  function notes() { E.notes.replaceChildren(h('summary', '', t('notes')), h('ul', '', [...(S.sold && S.sold.length ? [t('n_sold', { l: S.sold.map(([i, q]) => `${num(q)}× ${G.item(i) ? G.item(i).name : i}`).join(', ') })] : []), ...(S.plan && S.plan.roomy ? [t('n_roomy')] : []), ...S.notes].map((n) => h('li', '', n)))); E.notes.classList.toggle('d-none', !S.notes.length && !(S.sold && S.sold.length)) }

  /* ---- Township: a lane of its own below the steps. It is only drawn again when something in it has changed */
  let townKey = ''
  /* Township: a box on the page of the planner, and an overview on the page of the skill itself, below the numbers of the game and above its menu */
  const home = h('div', 'col-12 gp-page gp-town d-none'); let homeKey = '', logs = (() => { try { return localStorage.getItem('goalPlanner:townLog') !== '0' } catch { return true } })()
  const settled = () => { if (home.isConnected) return true; const box = document.getElementById('township-container'), menu = document.getElementById('DIV_CATEGORY_MENU'); if (!box) return false; if (menu && box.contains(menu)) menu.before(home); else box.append(home); return true }, atTown = () => !!game.openPage && game.openPage.id === 'melvorD:Township'
  function townWords(l) {
    const e = l.next, x = l.wait.reduce((a, b) => (!a || b[2] > a[2] ? b : a), null), z = l.start
    return {
      what: !l.on ? '' : !e ? t(l.busy ? 'tw_busy' : 'tw_all') : t('tw_build', { b: e.b.name, x: e.x.name }),
      why: !e || !l.on ? '' : x ? t('tw_wait', { n: num(Math.ceil(x[1])), r: x[0].name }) + (x[2] < Infinity ? ` (${t('in', { x: dur(Math.ceil(x[2] / 3600) * 3600) })})` : '') : l.gp > 0 ? t(l.safe > 0 ? 'tw_gps' : 'tw_gp', { n: num(Math.ceil(l.gp)), r: num(l.safe || 0) }) : '',
      now: t('tw_now', { l: l.level, p: num(l.pop), h: num(Math.round(l.health)) }), rate: t('tw_rate', { n: num(Math.round(l.net)) }), book: l.on || l.spent ? t('tw_book', { a: num(Math.round(l.spent)), b: num(Math.round(l.earned)), c: num(Math.round(l.pot)) }) : '',
      own: z ? z.idle ? t('tw_idle', { n: num(Math.round(town.GIFT / town.WEALTH)) }) : t('tw_self', { m: town.SLOW * 100, x: z.slow === null ? '' : z.slow > town.SLOW ? t('tw_slow', { p: num(Math.ceil(z.slow * 100)) }) : z.short > 0 ? t('tw_short', { n: num(Math.ceil(z.short)) }) : '' }) : l.took && Date.now() - l.took < 7 * 864e5 ? t('tw_took', { n: num(town.GIFT), d: new Date(l.took).toLocaleString() }) : '',
      due: l.due > 0 ? t('tw_due', { n: num(l.due) }) : '',
      gift: l.ask && game.gp.amount >= town.GIFT,
    }
  }
  const townRow = (k, v) => h('div', 'gp-row', h('span', 'gp-k', t(k)), h('span', 'gp-v', v)), townIcon = () => img(G.skill('melvorD:Township').media, 'gp-i-s')
  const townBtns = (l, w) => h('div', 'gp-btns', w.gift && btn(t('tw_give', { n: num(town.GIFT) }), 'btn-info', () => { town.give(); drawTowns() }), btn(t(l.on ? 'a_pause' : 'tw_start'), l.on ? 'btn-dark' : 'btn-success', () => { town.set(!l.on); drawTowns() }))
  const drawTowns = () => { drawTown(); drawHome() }
  function drawTown() {
    const l = town.look(); if (!l) { townKey = ''; E.town.replaceChildren(); return } const w = townWords(l), key = JSON.stringify([l.on, w]); if (key === townKey && E.town.firstChild) return; townKey = key
    E.town.replaceChildren(h('div', 'gp-box', h('div', 'gp-h', h('h3', '', townIcon(), 'Township'), townBtns(l, w)), h('div', 'gp-dim', t(l.on ? 'tw_on' : 'tw_off')), l.ask && h('div', 'gp-dim', t('tw_ask', { n: num(town.GIFT) })), w.own && h('div', 'gp-dim', w.own), w.due && h('div', 'gp-dim', w.due), townRow('tw_town', w.now), townRow('tw_gain', w.rate), w.what && townRow('tw_next', w.why ? `${w.what}, ${w.why}` : w.what), w.book && townRow('tw_money', w.book)))
  }
  const named = (r, id) => { const o = id && r.getObjectByID(id); return o ? o.name : '' }
  function logLine(e) { const T = game.township; const l = e.k === 'sell' ? e.a.split(',').map((a) => named(T.resources, a)) : []; if (l.length > 1) return t('tw_l_sells', { a: l.join(', '), g: num(Math.round(e.gp)) }); return t((e.k === 'task' || e.k === 'repair') && e.n === 1 ? `tw_l_${e.k}1` : `tw_l_${e.k}`, { n: num(Math.round(e.n)), g: num(Math.round(e.gp)), a: e.k === 'build' ? named(T.buildings, e.a) : named(T.resources, e.a), x: named(T.biomes, e.x) }) }
  function drawHome() {
    if (!settled()) return; const l = town.look(); home.classList.toggle('d-none', !l); if (!l) { homeKey = ''; home.replaceChildren(); return }
    const w = townWords(l), e = l.next, m = l.mile, lines = l.log.slice(0, 12).map((z) => [clock(z.at), logLine(z)]), state = !l.on ? t('tw_halt_h') : l.busy ? t('tw_works') : w.why ? w.why[0].toUpperCase() + w.why.slice(1) : t(e ? 'tw_rest' : 'tw_all')
    const gain = l.on ? t('tw_split', { n: num(Math.round(l.net)), a: num(Math.round(l.tax)), b: num(-l.keep), c: num(l.sold) }) : w.rate, far = !m ? '' : m.lv ? t(m.n === 1 ? 'tw_level1' : 'tw_level', { l: m.lv, n: num(m.n) }) + (m.s && m.s < 30 * 86400 ? ` (${t('in', { x: dur(m.s) })})` : '') : t('tw_built', { a: num(m.done), b: num(m.all) })
    const key = JSON.stringify([l.on, w, l.aim, lines, state, gain, far, logs]); if (key === homeKey && home.firstChild) return; homeKey = key
    const list = h('details', 'gp-town-log', h('summary', '', t('tw_log'), lines.length ? h('span', 'gp-dim', ` ${lines[0][0]} ${lines[0][1]}`) : h('span', 'gp-dim', ` ${t('tw_none')}`)), h('ul', '', ...lines.map(([a, b]) => h('li', '', h('span', 'gp-dim', a), h('span', '', b))))); list.open = logs && lines.length > 0
    list.addEventListener('toggle', () => { if (!lines.length || logs === list.open) return; logs = list.open; try { localStorage.setItem('goalPlanner:townLog', logs ? '1' : '0') } catch { /* no room */ } })
    home.replaceChildren(h('div', 'gp-box', h('div', 'gp-h', h('h3', '', townIcon(), t(l.on ? 'tw_run' : 'tw_halt')), townBtns(l, w)), townRow('tw_state', state), l.on && e && townRow('tw_next', `${w.what}, ${t('tw_for', { x: t(`tw_a_${l.aim[0]}`, { x: l.aim[1] || '' }) })}`), l.on && l.ask && h('div', 'gp-dim', t('tw_ask', { n: num(town.GIFT) })), l.on && w.own && h('div', 'gp-dim', w.own), w.due && h('div', 'gp-dim', w.due), townRow('tw_gain', gain), far && townRow('tw_mile', far), w.book && townRow('tw_money', w.book), list))
  }

  /* ---- bar on the other pages */
  let barKey = ''
  /* the bar sits in the coloured header of the page, between the name of the page and the buttons on the right, as far as there is room for it (other mods put buttons there too); otherwise in a row of its own below. wide: how much of it fits */
  const theme = document.getElementById('header-theme'), cloud = theme && theme.querySelector('.header-cloud-save'), broad = (e) => [...e.children].reduce((n, x) => { const c = getComputedStyle(x); return c.display === 'none' || c.position === 'absolute' ? n : n + x.offsetWidth + (parseFloat(c.marginLeft) || 0) + (parseFloat(c.marginRight) || 0) }, 0)
  function place() {
    const inner = theme && cloud && cloud.parentElement === theme && head.offsetHeight ? theme.clientWidth - 40 - [...theme.children].reduce((n, e) => n + (e === bar ? 0 : broad(e)), 0) - 40 : 0, into = inner >= (bar.classList.contains('gp-in') ? 330 : 360)
    if (into ? bar.parentElement !== theme : bar.parentElement === theme || !bar.isConnected) into ? cloud.before(bar) : head ? head.after(bar) : main.prepend(bar)
    const w = into ? inner : main.clientWidth; bar.classList.toggle('gp-in', into); bar.classList.toggle('gp-w1', w >= 640); bar.classList.toggle('gp-w2', w >= 900)
  }
  window.addEventListener('resize', () => bar.classList.contains('d-none') || place())
  function drawBar() {
    const p = S.meta && S.plan, b = p && p.blocks[p.ptr], here = game.openPage && game.openPage.id === 'goalPlanner:Planner', on = !!b && showBar() && !here && S.goals.length > 0; bar.classList.toggle('d-none', !on); if (!on) { barKey = ''; return } place()
    const g = G.progress(b, p.base || (p.base = G.baseline(b))), [k, s] = state(b), key = `${p.id}|${p.ptr}|${p.seconds}|${S.auto}|${t('now')}`
    if (key !== barKey) {
      barKey = key; const l = G.look(b), [gm, gs] = goalLook(S.goals[0]), nx = p.blocks.slice(p.ptr + 1, p.ptr + 5), all_ = h('span', 'gp-dim'), st = h('span', 'gp-dim'), dot = h('span'), m = h('div', 'gp-bar-m'), lf = h('span', 'gp-bar-l'); bar._ = { all_, st, dot, m, lf }
      bar.replaceChildren(h('div', 'gp-bar-g', img(gm, 'gp-i', gs), h('div', '', h('b', '', gs + (S.goals.length > 1 ? ` +${S.goals.length - 1}` : '')), all_)), h('div', 'gp-bar-c', icon(b, l), h('div', 'gp-bar-t', h('div', '', dot, h('b', '', b.k === 'buy' && !(l.up && l.up.kind === 'task') ? `${verb(b, l)}: ${label(b, l)}` : label(b, l)), ' ', h('span', 'gp-dim', cond(b))), h('div', 'gp-bar-p', m, lf, st))), nx.length > 0 && h('div', 'gp-bar-n', h('span', 'gp-dim gp-bar-w', t('after')), nx.map((x) => { const q = G.look(x); return img(q.media, 'gp-i', `${label(x, q)} ${cond(x)}`) })), autoBtn(true))
    }
    const _ = bar._; bar.lastChild.title = S.auto ? '' : t('a_start'); _.dot.className = `gp-dot gp-${k}`; _.st.textContent = S.why ? autoText() : k === 'match' ? '' : s; _.m.replaceChildren(meter(G.shown(b, g).part)); _.lf.textContent = b.k === 'buy' ? '' : t('left', { x: dur(b.dt * (1 - g.part)) }); _.all_.textContent = `${t('leftAll')} ${dur(left(p, g.part))}`
  }
  const visible = () => !page.classList.contains('d-none')
  const ui = { all() { goals(); status(); now(); next(); drawTown(); notes(); drawBar() }, status, notes, bar: drawBar, town() { if (visible()) drawTown(); if (atTown()) drawHome() }, tick() { if (visible()) tickNow(); drawBar() }, lack() { if (shown && form.t === 'task') drawForm() } }
  new MutationObserver(() => visible() && guide.shown()).observe(page, { attributes: true, attributeFilter: ['class'] }); guide.shown()
  return ui
}
