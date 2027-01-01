/* The guide of the planner page: a click on the icon or on the link in the header opens the window that the game has for its skills ("Game Guide"), with a page of ours in it.
   KEEP IT UP TO DATE: whoever changes what the mod does changes the words here too (mod/test/guide.js finds goals and settings without words). Numbers come from the mod itself */
const WORDS = {
  link: 'Game Guide', intro: 'Choose what you want to reach and the Goal Planner looks for the fastest way there.', intro2: '“Work through it for me” then plays the steps on its own, and you can pause it at any time.', state: 'In your game right now: {x}', version: 'Goal Planner {v}',
  h_plan: 'Goals and plan', h_auto: 'What happens on its own', h_bank: 'Bank and GP', h_side: 'Beside the plan', h_sets: 'Settings',
  goals: ['Goals', 'Kinds of goals: {kinds}. One click on a picture adds a goal, another click takes it away. A running plan is adjusted a few seconds later.'],
  steps: ['Steps', 'Each step says what to do, until when and with which equipment. It may train another skill or buy an upgrade first if that saves more time than it takes. Several goals are finished one after another wherever that takes no longer.'],
  next: ['Up next', 'With several goals or many steps, the steps are in groups. A group is named after what it works towards, such as an upgrade or a level, with your goal below it. A click opens or closes it.'],
  search: ['Better plans', 'The search goes on in the background while you play, and starts again from your real progress after each step. When it finds nothing better for a while, it also tries completely new plans and takes one only if it is at least 1 % shorter. Times are averages, luck can make them shorter or longer.'],
  play: ['Work through it for me', 'Starts the steps, changes equipment, potions, familiars and prayers, buys and builds what the plan asks for and hands in the Township Tasks you chose. If the plan has just changed, a new step waits {settle} seconds so that you can see it first. A step that cannot run right now is put off and tried again later.'],
  food: ['Food and safety', 'Puts food on and eats in time. With few hitpoints and no food it cooks, heals or does something harmless first.'],
  potions: ['Potions', 'Brewed and used where they save more time than they cost. A recipe gives the tier of its own mastery, so higher tiers come with more brewing. Potions in your bank are used too.'],
  tablets: ['Summoning', 'Using tablets in other steps gives Summoning XP, so long plans train it that way. Marks found on the side count.'],
  charges: ['Gloves with charges', 'Worn only while the step really needs them and taken off afterwards.'],
  pool: ['Mastery Pool', 'Only what is above 95 % is spent, so the bonus of the last checkpoint stays.'],
  slots: ['Bank slots', 'With fewer than {low} free slots, making room comes first: things without any use go, then slots are bought as far as the GP go. Once {low} were free, the plan decides: late in the game slots cost millions, and it keeps fewer spare ones.'],
  sell: ['What is sold', 'A step for GP sells what it has made itself, not your stock from before. Apart from that only things without any use and spare pieces of gear go. When slots are short, loot that no step needs until a later one brings it again goes too, and small things {loot}. The planner page lists what was sold to free slots.'],
  keep: ['What always stays', 'Seeds, the Stardust you already had, the last piece of gear with a bonus and everything you have locked in the bank.'],
  farming: ['Farming', 'Never a step. With the separate mod SEMI Auto Farming, the herb plots get the herbs the plan needs first, in the order of the steps. Seeds that a goal or a step needs are held back, that is why some stay in your bank unplanted. Without that mod, the plan counts herbs as available.'],
  farm0: 'SEMI Auto Farming is not installed.', farm1: 'SEMI Auto Farming is installed, but herbs are switched off in it.', farm2: 'the plan chooses the herbs that SEMI Auto Farming plants.', farm3: 'SEMI Auto Farming plants herbs in its own order (see settings below).',
  town: ['Township', 'Never a step either. “Look after it for me” in its box builds, repairs, heals and sells surplus resources beside the plan. Your goals come first: the town gets GP the plan does not need, what it earns itself and what you give it. Once nothing is left to build, the plan counts on the GP it earns. Once per town it takes {gift} GP to start with, if your goals take at most {slow} % longer for it. If a step needs that GP first, the town gets it back from the next GP that comes in. While it saves for a trading post it still builds what is cheap. What it does, what it waits for and its last actions are shown on the Township page of the game.'],
  town0: 'switched off.', town1: 'running.', town2: 'There is no town yet.',
  tasks: ['Township Tasks', 'Open tasks can be goals. Others are handed in only if the reward makes the plan shorter. While Township is looked after, Casual Tasks that take nothing you could need are handed in as well. The last piece of useful gear is never handed in.'],
  never: ['Not planned', 'Golbin Raid, things that need an expansion you do not have, and items from past events.'],
  sets: 'You find them in the mod settings of the game under Goal Planner.', lootN: 'stay (switched off in the settings)', lootT: 'that you would have again within {n} minutes',
}
export function createGuide({ S, G, X, farm, town, prefs, kinds, low, version }) {
  const { t, num } = X, w = (s, v = {}) => { for (const k in v) s = s.split(`{${k}}`).join(v[k]); return s }, h = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; for (const k of kids.flat(3)) if (k) e.append(k); return e }
  const picture = (src, cls) => { const e = h('img', cls); e.src = src; e.alt = ''; return e }, main = (n) => G.pic(`assets/media/main/${n}.png`), skill = (n) => { const s = G.skill(`melvorD:${n}`); return s ? s.media : main('question') }
  /* one entry like in the guides of the game: picture, name, some words. now: how it is in this game at the moment */
  const entry = (src, [name, text], v, now) => h('div', 'media d-flex align-items-center push', h('div', 'mr-3', picture(src, 'm-2 gp-g-i')), h('div', 'media-body text-left', h('div', 'font-w600', name), h('div', 'font-w400 font-size-sm', w(text, v)), now && h('div', 'font-w400 font-size-sm text-info', w(WORDS.state, { x: now }))))
  const part = (name, ...l) => h('div', 'col-md-6', h('div', 'block-content block-content-full', h('div', 'py-2 text-left', h('h4', 'mb-2', name)), l))
  function draw(page) {
    const W = WORDS, loot = +prefs.get('loot', '30'), there = farm.there(), f = !there ? W.farm0 : !farm.enabled() ? W.farm1 : prefs.get('farm', true) !== false ? W.farm2 : W.farm3
    page.replaceChildren(h('h2', 'h1 mb-2', picture(main('milestones_header'), 'm-2 gp-g-l'), t('title')), h('h5', 'font-w400', W.intro), h('h5', 'font-w400 mb-5', W.intro2), h('div', 'col-12', h('div', 'row row-deck',
      part(W.h_plan, entry(main('milestones_header'), W.goals, { kinds: kinds.map((k) => t(`t_${k}`)).join(', ') }), entry(main('completion_log'), W.steps), entry(main('statistics_header'), W.next), entry(main('upgrade'), W.search)),
      part(W.h_auto, entry(main('mastery_header'), W.play, { settle: S.settle }), entry(skill('Hitpoints'), W.food), entry(skill('Herblore'), W.potions), entry(skill('Summoning'), W.tablets), entry(skill('Thieving'), W.charges), entry(main('mastery_pool'), W.pool)),
      part(W.h_bank, entry(main('bank_header'), W.slots, { low }), entry(main('coins'), W.sell, { loot: loot > 0 ? w(W.lootT, { n: loot }) : W.lootN }), entry(G.pic('assets/media/bank/bird_nest.png'), W.keep)),
      part(W.h_side, entry(skill('Farming'), W.farming, {}, f), entry(skill('Township'), W.town, { gift: num(town.GIFT), slow: town.SLOW * 100 }, town.there() ? town.on() ? W.town1 : W.town0 : W.town2), entry(G.pic('assets/media/skills/township/menu_tasks.png'), W.tasks), entry(G.pic('assets/media/monsters/goblin.png'), W.never)))),
    h('div', 'col-12 text-left', h('div', 'block-content block-content-full', h('h4', 'mb-2', W.h_sets), h('div', 'font-size-sm mb-2', W.sets), h('ul', 'font-size-sm mb-3 pl-4', prefs.list().map(([name, now]) => h('li', '', `${name}: `, h('b', '', now)))), h('div', 'font-size-xs gp-dim', w(W.version, { v: version })))))
  }
  /* the window of the game shows #tutorial-page-<page> in English and #tutorial-page-<page>-1 in all other languages. Its pages are hidden one by one, so ours are hidden whenever another one is opened */
  const box = document.querySelector('#modal-game-guide .block-content'), pages = ['', '-1'].map((x) => { const e = h('div', 'py-2 text-center d-none gp-guide'); e.id = `tutorial-page-Planner${x}`; return e }); if (box) box.append(...pages)
  const link = document.getElementById('game-guide-header-link'), mine = () => game.openPage && game.openPage.id === 'goalPlanner:Planner'
  if (box) $('#modal-game-guide').on('show.bs.modal', () => { if (mine()) pages.forEach(draw); else pages.forEach((e) => e.replaceChildren()) })
  return { shown() { if (box && link && mine()) link.classList.remove('d-none') } }      // the game shows the link only on the pages of skills, and decides that anew for each page
}
