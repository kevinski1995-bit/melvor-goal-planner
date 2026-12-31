/* Everything that reads the running game: snapshot of the character, names and pictures, progress of a block, current activity. Nothing here changes the game. */
const REALM = 'melvorD:Melvor'
const DUST = ['melvorF:Stardust', 'melvorF:Golden_Stardust']
let meta, xpt, sell, keep, charges, most, S = { loot: {}, gath: {}, goals: [] }
export const setState = (s) => { S = s }
export function setMeta(m) { meta = m; xpt = m.xpt; charges = new Set(m.charges); sell = new Map(m.items.map((i, n) => [i, m.sell[n]])); keep = new Set(m.keep.map(i => m.items[i])); most = new Map(m.items.map((i, n) => [i, m.most[n]])) }
/* pieces that a step for GP may use up */
export const own = (id) => (!most || most.get(id) === Infinity ? (S.loot[id] || 0) + (S.gath[id] || 0) : Infinity)
/* pieces of an item that may be sold when there are q: what a step for GP has made (the stock from before never shrinks), and what is more than can be of any use. Goals keep their items */
export function free(id, q) {
  if (!sell.get(id) || charges.has(id) || seed(id)) return 0; let k = Math.max(keep.has(id) ? 1 : 0, Math.min(most.get(id) ?? Infinity, q - (S.loot[id] || 0))); for (const g of S.goals) if (g.t === 'item' && g.item === id) k = Math.max(k, g.qty); return Math.max(0, q - k)
}
export const charged = (id) => charges.has(id)
/* seeds are never sold, wherever they come from: Farming needs them for the first ingredient of the potions (kko 27.12.) */
let seeds = null; const seedy = () => { const l = new Set(game.farming ? game.farming.actions.allObjects.map((a) => a.seedCost && a.seedCost.item && a.seedCost.item.id).filter(Boolean) : []); if (l.size) for (const i of game.items.allObjects) if (i instanceof OpenableItem && i.dropTable && i.dropTable.sortedDropsArray.length && i.dropTable.sortedDropsArray.every((d) => l.has(d.item.id))) l.add(i.id); return l }
export const seed = (id) => (seeds ||= seedy()).has(id)      // with the nests and sacks that hold nothing but seeds
/* pieces of a list that sit in the slot of one with charges: they are for the end of the step, when the charges are used up. passive: this one has a slot of its own */
export function spare(ids, passive) { const at = (id) => { const i = item(id); return i && i.validSlots && i.validSlots[0] }, l = new Set(ids.filter(charged).map(at)); return ids.filter((id) => id !== passive && !charged(id) && l.has(at(id))) }
export const useless = (id) => most.get(id) !== undefined && most.get(id) !== Infinity
/* harvests come in on the side (from the player or another mod): they are never the product of a step for GP */
let crops = null; export const grown = (id) => (crops ||= new Set(game.farming ? game.farming.actions.allObjects.map((a) => a.product && a.product.id) : [])).has(id)
export const skill = (id) => game.skills.getObjectByID(id)
export const item = (id) => game.items.getObjectByID(id)
export const xpFor = (L) => xpt[L - 1]
export const level = (x) => { let L = 1; while (L < 99 && xpt[L] <= x + 1e-6) L++; return L }
const media = (o, f = 'assets/media/main/question.png') => (o && o.media) || assets.getURI(f)
export const pic = (p) => assets.getURI(p)
export const GP = () => pic('assets/media/main/coins.png')

/* ---- objects behind the ids of the planner */
export function action(skillID, id, kind) {
  if (kind === 'altmagic') return game.altMagic.actions.getObjectByID(id)
  const s = skill(skillID); return s && s.actions ? s.actions.getObjectByID(id.split('&')[0]) : undefined
}
/* 'tree&tree' stands for two trees that are cut at once */
export const trees = (b) => b.act.split('&').map((id) => action(b.skill, id))
/* the bonfire of a block: of the logs that burn (1), or the best one of the level (2, and 3 = free with the potion) */
export function bonfire(b) {
  const f = game.firemaking; if (!b.bf) return undefined; if (b.bf === 1) return action(b.skill, b.act)
  return f.actions.filter((a) => a.baseBonfireInterval > 0 && !a.hasAbyssalBonfire && a.level <= f.level && (a.realm === undefined || a.realm.id === REALM)).sort((x, y) => y.level - x.level)[0]
}
const loose = (reg, key) => reg.getObjectByID(key) || reg.getObjectByID('melvorF:' + key) || reg.getObjectByID('melvorD:' + key)
/* upgrade key -> {name, media, page, rank} */
export function upgrade(key) {
  const i = key.indexOf(':'), k = key.slice(0, i), rest = key.slice(i + 1); if (k === 'task') { const j = jobOf(key); return { name: 'Township Task', media: media(skill('melvorD:Township')), page: 'melvorD:Township', obj: j && j.task, job: j, kind: k } }
  if (k === 'shop') { const p = game.shop.purchases.getObjectByID(rest); return { name: p ? p.name : rest, media: media(p), page: 'melvorD:Shop', obj: p, kind: k } }
  if (k === 'agi') { const o = game.agility.actions.getObjectByID(rest); return { name: o ? o.name : rest, media: media(o), page: 'melvorD:Agility', obj: o, kind: k, slot: o ? o.category + 1 : 0 } }
  if (k === 'pillar') { const o = loose(game.agility.pillars, rest); return { name: o ? o.name : rest, media: media(o), page: 'melvorD:Agility', obj: o, kind: k } }
  const m = /^(.+):([su])(\d+):(\d+)$/.exec(rest), o = m && game.astrology.actions.getObjectByID(m[1]), l = o && (m[2] === 's' ? o.standardModifiers : o.uniqueModifiers), mod = l && l[+m[3]]
  return { name: o ? o.name : rest, media: media(o), page: 'melvorD:Astrology', obj: o, kind: k, star: m ? m[2] : '', n: m ? +m[3] + 1 : 0, rank: m ? +m[4] : 0, mod }
}
/* the skills that a purchase makes better, from the modifiers of the game. Empty: it helps in all of them, or cannot be told */
export function helps(b) {
  const o = new Set(); for (const k of b.own || []) { const u = upgrade(k), x = u.kind === 'astro' ? u.mod : u.obj, l = x ? [x.modifiers, x.stats && x.stats.modifiers, x.contains && x.contains.stats && x.contains.stats.modifiers].flatMap((z) => z || []) : []; for (const m of l) if (m.skill) o.add(m.skill.id) }
  return [...o]
}
export const foods = () => (meta ? meta.food : game.items.filter((i) => i instanceof FoodItem).map((i) => i.id)),      // (without tables: during the hours offline)
   bones = () => meta.bones, chests = () => meta.chests, keeps = (id) => keep.has(id)
export function owned(key) {
  if (key.startsWith('task:')) return !jobOf(key)      // a task that is gone has been handed in
  const u = upgrade(key); if (!u.obj) return false
  if (u.kind === 'shop') return game.shop.getPurchaseCount(u.obj) > 0
  if (u.kind === 'agi') return [...courses()].some((c) => [...c.builtObstacles.values()].includes(u.obj))
  if (u.kind === 'pillar') return [...courses()].some((c) => [...c.builtPillars.values()].includes(u.obj))
  return !!u.mod && u.mod.timesBought >= u.rank
}
/* obstacles (or pillars) that are goals and share a place cannot stand at the same time: each counts from the moment it was built once. The game counts that for obstacles, for pillars the goal remembers it (`had`) */
const place = (g) => { const u = g.t === 'own' && /^(agi|pillar):/.test(g.key) ? upgrade(g.key) : null; return u && u.obj ? `${u.kind}|${u.obj.course ? u.obj.course.realm.id : ''}|${u.obj.category}` : '' }
const shared = (g) => { const p = place(g); return !!p && S.goals.some((x) => x.t === 'own' && x.key !== g.key && place(x) === p) }
export const built = (g) => shared(g) && (g.key.startsWith('agi:') ? game.agility.getObstacleBuildCount(upgrade(g.key).obj) > 0 : !!g.had)
export function remember() { for (const g of S.goals) if (g.t === 'own' && !g.had && g.key.startsWith('pillar:') && shared(g) && owned(g.key)) g.had = true }
/* the planner splits Into the Mist into phases "id/phase"; entries "upgrade:X" stand for a purchase in the shop */
export const stronghold = (id) => game.strongholds && game.strongholds.getObjectByID(id.split('/')[0]), tier = (id) => id.split('/')[1]      // 'melvorF:StrongholdOfMagic/Augmented'
export const dungeon = (id) => game.dungeons.getObjectByID(id.split('/')[0]) || stronghold(id)
export const clears = (id) => { const o = dungeon(id); return !o ? 0 : o === stronghold(id) ? o.timesCompleted : game.combat.getDungeonCompleteCount(o) }
export const runs = () => [...new Set(meta.dungeons.map((d) => d.split('/')[0]))].map(dungeon).filter(Boolean)      // everything that can be cleared, each once
export const category = (id) => loose(game.combat.slayerTask.categories, id)
export const aurora = (id) => id && loose(game.auroraSpells, id), curse = (id) => id && loose(game.curseSpells, id)
export const bought = (id) => { if (id.startsWith('pet:')) return game.shop.purchases.find((p) => p.contains.pet && p.contains.pet.id === id.slice(4)); const m = /^(?:upgrade|pack):(.+)$/.exec(id); return m ? loose(game.shop.purchases, m[1]) : undefined }
export const chest = (id) => id.startsWith('pack:') ? item(id.slice(5)) : undefined      // a chest that is made of shards in the bank and opened at once
export const SLOT = 'melvorD:Extra_Bank_Slot', TOKEN = 'melvorF:Bank_Slot_Token', slots = () => { const p = game.shop.purchases.getObjectByID(SLOT); return p ? game.shop.getPurchaseCount(p) : 0 }      // slots of the bank that were bought
/* a number of bought slots as the bank shows it: with those of the start, of tokens and of whatever else gives some */
export const places = (n) => n + game.bank.maximumSlots - slots()
export const readings = () => meta.read, crown = () => meta.crown, isRead = (id) => (id === 'melvorF:Merchants_Permit' ? !!game.merchantsPermitRead : !!game.fishing.secretAreaUnlocked)
const pet = (id) => game.pets.getObjectByID(id.slice(4))
const courses = () => game.agility.courses.values()

/* ---- stock: bank, worn equipment of all sets, equipped food */
export function stock() {
  const m = new Map(), add = (i, q) => { if (i && q > 0 && i.id !== 'melvorD:Empty_Equipment' && i.id !== 'melvorD:Empty_Food') m.set(i.id, (m.get(i.id) || 0) + q) }
  game.bank.items.forEach((b, i) => add(i, b.quantity))
  const p = game.combat.player; for (const s of p.equipmentSets) for (const e of Object.values(s.equipment.equippedItems)) if (!e.isEmpty && !e.occupiedBy) add(e.item, e.quantity)
  for (const f of p.food.slots) add(f.item, f.quantity)
  if (!meta) return m      // (right after the start: the tables are still being read)
  for (const id of charges) { const i = item(id); if (i) { const c = game.itemCharges.getCharges(i); if (c > 0) m.set(id, c); else m.delete(id) } }
  m.set('currency:SlayerCoins', game.slayerCoins.amount)
  for (const o of runs()) { const n = clears(o.id); if (n) m.set('cleared:' + o.id, n) }
  for (const id of meta.items) {
    if (id.startsWith('pack:')) { if (S.packs && S.packs[id]) m.set(id, S.packs[id]); continue } const p = bought(id); if (p && game.shop.getPurchaseCount(p) > 0) m.set(id, 1)      // the game does not count purchases that only bring items: the book of the mod does
    if (id.startsWith('pet:')) { const x = pet(id); if (x && game.petManager.isPetUnlocked(x)) m.set(id, 1) }
  }
  for (const [, z] of game.cooking.stockpileItems) add(z.item, z.quantity)      // cooked on the side, not collected yet
  for (const id of meta.read) if (isRead(id)) m.set(id, Math.max(1, m.get(id) || 0)); if (game.township && skill('melvorD:Township')) { const w = game.township; m.set('skill:melvorD:Township', w.level); for (const id of meta.items) if (id === 'town:tasks') m.set(id, w.tasks.getTasksCompletedInRealm(game.defaultRealm)); else if (id.startsWith('town:')) { const o = w.buildings.getObjectByID(id.slice(5)); if (o) m.set(id, w.countNumberOfBuildings(o)) } } m.set('currency:PrayerPoints', p.prayerPoints)
  const c = game.combat, a = c.selectedArea      // an unfinished run: every phase uses up the one before
  if (a && c.isActive && meta.dungeons.includes(a.id + '/mob')) { const k = c.areaProgress - (a.monsters.length - 3); if (k <= 0) { if (c.areaProgress > 0) m.set(`cleared:${a.id}/mob`, Math.min(20, c.areaProgress)) } else m.set(`cleared:${a.id}/${k}`, 1) }
  for (const id of meta.items) if (id.startsWith('tasks:')) { const c = loose(game.combat.slayerTask.categories, id.slice(6)); if (c && c.tasksCompleted) m.set(id, c.tasksCompleted) }
  for (const id of hunted) m.set('kills:' + id, kills(id))
  return m
}
/* what a piece of food really heals: at most what is missing (ch of the block, in the unit of the tables), the same rule as in the planner */
export const heal = (i, ch) => { const h = game.combat.player.getFoodHealing(i), base = i.healsFor * numberMultiplier; return ch > 0 && base > 0 ? h * Math.min(1, ch * numberMultiplier / base) : h }
/* minFood: food of which there is less than that many hitpoints is left out, because a dungeon has to be done with one kind */
export function snapshot(minFood, ch) {
  const s = { xp: {}, mxp: {}, pool: {}, items: Object.fromEntries(stock()), marks: {}, own: [], gp: game.gp.amount, locked: [...game.bank.lockedItems].map((i) => i.id) }
  for (const id in s.items) { const i = item(id), l = i && i.equipRequirements || []; if (l.some((r) => r.type !== 'SkillLevel' && r.type !== 'AllSkillLevels' && !game.checkRequirement(r))) delete s.items[id] }      // cannot be worn, for a reason that the planner does not know (the cape that asks for 100 % completion): as if it was not there
  if (minFood > 0) for (const id of meta.food) if (s.items[id] && s.items[id] * heal(item(id), ch) < minFood) delete s.items[id]
  for (const id of meta.skills) { const k = skill(id); if (!k) continue; s.xp[id] = k.xp; if (k.hasMastery) s.pool[id] = k.getMasteryPoolXP(game.realms.getObjectByID(REALM)) }
  for (const [id, sk] of meta.mids) { const k = skill(sk), a = k && k.actions.getObjectByID(id); if (a) { const x = k.getMasteryXP(a); if (x > 0) s.mxp[id] = x } }
  for (const id of meta.marks) { const a = game.summoning.actions.getObjectByID(id), n = a ? game.summoning.getMarkCount(a) : 0; if (n) s.marks[id] = n }
  for (const [k] of meta.boosts) if (owned(k)) s.own.push(k)
  /* slots of the bank that do not come from the shop count as tokens; obstacles: how often they were built and which ones stand */
  const own = slots(), tok = given(own); s.bank = own; s.occ = game.bank.occupiedSlots; if (tok > 0 && meta.items.includes(TOKEN)) s.items[TOKEN] = (s.items[TOKEN] || 0) + tok
  s.built = meta.boosts.filter((b) => b[1] === 'agility').map(([k]) => { const u = upgrade(k), on = s.own.includes(k); return [k, u.obj && u.kind === 'agi' ? game.agility.getObstacleBuildCount(u.obj) : on ? 1 : 0, on] }).filter((z) => z[1] || z[2])
  s.loot = { ...S.loot }; s.gath = { ...S.gath }; if (S.old) s.old = { ...S.old }
  return s
}
/* slots that were not bought: tokens that were used, or another mod. They stand as tokens in what the planner gets, but none of them can be given away */
const given = (own) => Math.max(0, game.bank.maximumSlots - 20 - own - (meta.boosts.some(([k]) => /PillarofGenerosity/.test(k) && owned(k)) ? 10 : 0))
/* consumables that only the town gives: how many there are of each kind */
export function gifts() { const st = stock(), o = {}; for (const id of meta.extras || []) { const q = st.get(id); if (q >= 1) o[id] = q } return o }
/* base values of the running game in the order of the tables; null = not known here */
export function live() {
  const num = (x) => (typeof x === 'number' && isFinite(x) ? x : null), missing = []
  const acts = meta.acts.map(([sk, kind, id]) => {
    if (id.includes('&')) return null; const a = action(sk, id, kind); if (!a) { missing.push(id); return null } const own = kind === 'agility' || kind === 'cooking' || sk === 'melvorD:Woodcutting' || sk === 'melvorD:Firemaking'
    return [sk === 'melvorD:Runecrafting' || a.baseExperience === undefined ? null : num(a.baseExperience), own ? num(a.baseInterval ?? a.baseFiremakingInterval) : null]
  })
  const prices = meta.items.map((id) => { const i = item(id); return i && !seed(id) && i.sellsFor && i.sellsFor.currency === game.gp ? num(i.sellsFor.quantity) : null })
  const known = new Set(meta.acts.map((a) => a[0] + a[2])), extra = {}
  for (const id of new Set(meta.acts.map((a) => a[0]))) { const s = skill(id); if (!s || !s.actions) continue; const l = s.actions.filter((a) => (a.realm === undefined || a.realm.id === REALM) && !known.has(id + a.id)); if (l.length) extra[id] = l.map((a) => a.name) }
  const off = (id) => { const s = skill(id); return !s || s.isUnlocked === false }, no = { skills: meta.skills.filter(off), acts: [], monsters: meta.monsters.filter((id) => !game.monsters.getObjectByID(id)), dungeons: meta.dungeons.filter((id) => !dungeon(id)), boosts: meta.boosts.filter((b) => b[1] !== 'auto' && !upgrade(b[0]).obj).map((b) => b[0]), shopItems: [] }
  meta.acts.forEach(([sk, kind, id], n) => { if (id.split('&').some((x) => !action(sk, x, kind))) no.acts.push(n) }); meta.shopItems.forEach((id, n) => { if (!item(id) && !bought(id) && !chest(id)) no.shopItems.push(n) })
  return { acts, most: uses(), sell: prices, seeds: meta.items.filter(seed), missing, extra, no }
}

/* the planner knows its own recipes; what else the running game can still use is added here, so that it is never sold: every recipe, seed, upgrade and shop price */
export function uses() {
  const all = new Set(), once = new Map(), put = (l) => { for (const z of l || []) { const i = z && (z.item || (z.id && z)); if (i) all.add(i.id) } }, one = (l) => { for (const z of l || []) once.set(z.item.id, (once.get(z.item.id) || 0) + z.quantity) }
  for (const i of game.items.allObjects) if (i instanceof OpenableItem || i instanceof FoodItem || i instanceof PotionItem || i instanceof BoneItem || i instanceof MasteryTokenItem || i instanceof CompostItem) all.add(i.id)
  for (const s of [...game.skills.allObjects, game.altMagic]) if (s && s.actions) for (const a of s.actions.allObjects) { put(a.itemCosts); put(a.fixedItemCosts); put(a.nonShardItemCosts); for (const c of a.alternativeCosts || []) put(c.itemCosts); put(a.runesRequired); put(a.runesRequiredAlt); if (a.seedCost) put([a.seedCost]); if (a.log) put([a.log]) }
  for (const r of [game.attackSpells, game.auroraSpells, game.curseSpells]) if (r) for (const a of r.allObjects) { put(a.runesRequired); put(a.runesRequiredAlt) }
  for (const l of game.bank.itemUpgrades.values()) for (const u of l) one(u.itemCosts); for (const p of game.shop.purchases.allObjects) one(p.costs && p.costs.items)
  // stardust is of use as long as there is a star left to buy, afterwards only for what else it is spent on (its potion only gives more of it)
  const stars = game.astrology && game.astrology.actions.allObjects.some((a) => (a.realm === undefined || a.realm.id === REALM) && [...a.standardModifiers, ...a.uniqueModifiers].some((m) => m.timesBought < m.maxCount))
  return meta.items.map((id, n) => { const m = DUST.includes(id) ? (stars ? Infinity : once.get(id) || 0) : all.has(id) ? Infinity : Math.max(meta.most[n], (once.get(id) || 0) + (item(id) instanceof EquipmentItem ? 1 : 0)); most.set(id, m); return m })
}

/* how far the mastery pool of each skill can be filled (1 = 100 %), with the bonuses and mods of this game; for each familiar whether its tablet was ever made or found */
export const pools = () => meta.skills.map((id) => { const k = skill(id); if (!k || !k.hasMastery) return 1; const r = game.realms.getObjectByID(REALM), c = k.getBaseMasteryPoolCap(r); return c > 0 ? Math.max(k.getMasteryPoolCap(r), k.getMasteryPoolXP(r)) / c : 1 })
/* finds that make another plan worth while: new levels of the marks, pets, and the first piece of gear with a bonus that the running step does not make itself */
export function luck() {
  const b = S.plan && S.plan.blocks[S.plan.ptr], l = new Set([...game.petManager.unlocked].map((p) => p.id)); for (const id of meta.marks) { const a = game.summoning.actions.getObjectByID(id); for (let n = a ? game.summoning.getMarkLevel(a) : 0; n > 0; n--) l.add(`${id} ${n}`) }
  for (const id of stock().keys()) if (keep.has(id) && !(b && b.k === 'do' && b.kind !== 'combat' && makes(b, id))) l.add(id); return l
}
export const found = () => meta.marks.map((id) => { const a = game.summoning.actions.getObjectByID(id); return a && a.product && game.stats.itemFindCount(a.product) >= 1 ? 1 : 0 })

/* ---- progress of a block. base = values when the block became the current one */
export function funds(st) { let f = game.gp.amount; const locked = game.bank.lockedItems; for (const [id, q] of st) { const p = sell.get(id); if (!p || charges.has(id)) continue; const i = item(id); if (!i || locked.has(i)) continue; f += free(id, q) * p } return f }
const mastery = (sk, id) => { const k = skill(sk), a = k && k.actions.getObjectByID(id); return a ? k.getMasteryXP(a) : 0 }
/* mastery experience that the goals still want in a skill, less what the mastery pool has above its last checkpoint (95 %) */
/* loot that is quick to get again: item -> [the most that may be sold, seconds for a piece, the most of old stock], see quick() in worker.js */
export let quick = new Map(); export const setQuick = (l) => { quick = new Map((l || []).map(([i, q, s, o]) => [i, [q, s, o || 0]])) }
export let better = []; export const setBetter = (l) => { better = l || [] }      // see outdone() in auto.mjs
let want = null; export const setWant = (m) => { want = m }
function unpaid(s) { let r = 0; const l = want && want[s] || meta.mids.filter((z) => z[1] === s).map((z) => [z[0], xpFor(99)]); for (const [id, x] of l) r += Math.max(0, x - mastery(s, id)); const k = skill(s), m = game.realms.getObjectByID(REALM); return r - Math.max(0, k.getMasteryPoolXP(m) - 0.95 * k.getBaseMasteryPoolCap(m)) }
/* seeds that went into the ground since the page is open: a step that gathers seeds for the plots counts them as well, SEMI Auto Farming plants them at once */
const sown = new Map(); export const sow = (id, n) => sown.set(id, (sown.get(id) || 0) + n)
const gone = (b) => (b.cond && b.cond.t === 'item' && sown.get(b.cond.item)) || 0
export function baseline(b) { const st = stock(); return { sown: gone(b), xp: b.skill ? skill(b.skill).xp : 0, cond: value(b, st), q: b.item ? st.get(b.item) || 0 : 0, time: Date.now() } }
function value(b, st) {
  const c = b.cond; if (!c) return 0
  switch (c.t) { case 'xp': return skill(c.skill).xp; case 'item': return st.get(c.item) || 0; case 'gp': return funds(st); case 'mastery': return mastery(c.skill, c.action); case 'marks': { const a = game.summoning.actions.getObjectByID(c.mark); return a ? game.summoning.getMarkCount(a) : 0 } case 'pool': return unpaid(c.skill); case 'fill': return skill(c.skill).getMasteryPoolXP(realm()) }
  return 0
}
export const EVENT = 'melvorF:Impending_Darkness'
/* {done, part 0..1, now, goal} */
/* does this block make the item itself? Logs and some drops also come from the fields (grown), there only what the running step brings counts as its goods */
export function makes(b, id) {
  if (!b) return false; if (b.kind === 'combat') { const m = b.mon && game.monsters.getObjectByID(b.mon); return !!(m && m.lootTable && m.lootTable.drops.some((d) => d.item.id === id)) }
  return !!b.act && b.act.split('&').some((x) => { const a = action(b.skill, x, b.kind); return !!(a && a.product && a.product.id === id) })
}
/* a block for the mastery of another action than the one that runs: it fills the pool, and what is above 95 % pays for that mastery */
export const feeds = (b) => !!(b.cond && b.cond.t === 'mastery' && b.act && b.kind !== 'course' && !b.act.split('&').includes(b.cond.action))
export function progress(b, base, st = stock()) {
  if (b.k === 'buy') {
    if (b.slots) { const q = slots(); return { done: q >= b.slots, part: q >= b.slots ? 1 : 0, now: places(q), goal: places(b.slots) } }
    if (b.raze !== undefined) { const n = [...courses()].some((c) => c.builtObstacles.has(b.raze)) ? 0 : 1; return { done: n === 1, part: n, now: n, goal: 1 } }
    if (b.own) { const n = b.own.filter(owned).length; return { done: n === b.own.length, part: n / b.own.length, now: n, goal: b.own.length } }
    const q = st.get(b.item) || 0, goal = b.charges ? base.q + b.qty * 0.9 : Math.floor(b.until + 1e-6); return { done: q >= goal, part: q >= goal ? 1 : 0, now: q, goal }
  }
  const c = b.cond
  if (c.t === 'time') { const x = skill(b.skill).xp - base.xp; return { done: x >= b.xp * 0.999, part: Math.max(0, Math.min(1, b.xp > 0 ? x / b.xp : 1)), now: x, goal: b.xp } }
  if (c.t === 'pool') { const v = value(b, st), goal = Math.max(c.rest || 0, 0.5), done = v <= goal; return { done, part: done ? 1 : Math.max(0, Math.min(1, (base.cond - v) / Math.max(1e-9, base.cond - goal))), now: v, goal } }
  const v = value(b, st) + Math.max(0, gone(b) - (base.sown ?? gone(b))), goal = c.t === 'fill' ? c.xp - 0.5 : c.t === 'xp' || c.t === 'mastery' ? Math.max(c.xp - 0.01, Math.min(c.xp, xpFor(level(c.xp)))) : c.qty; return { done: v >= goal, part: v >= goal ? 1 : Math.max(0, Math.min(1, (v - base.cond) / Math.max(1e-9, goal - base.cond))), now: v, goal }
}
/* what the screen shows of a step. A new plan starts to count at the moment it was made for, but the same step goes on: S.steps remembers when each one began, whatever plan it is in, until it is finished */
const stepKey = (b) => { const c = b.cond || {}; return [b.kind, b.mon || b.dungeon || b.act, c.t, c.item || c.action || c.mark || c.skill || ''].join('|') }
const runs_ = (b) => (b.dungeon ? clears(b.dungeon) : b.mon ? kills(b.mon) : 0)
export function begun(b) {
  const l = S.steps ||= {}, k = stepKey(b); if (!l[k]) { const old = Object.keys(l); if (old.length > 7) delete l[old[0]]; l[k] = { v: value(b, stock()), sown: gone(b), n: 0, runs: runs_(b) } } return l[k]
}
export const finished = (b) => { if (b.k !== 'buy' && S.steps) delete S.steps[stepKey(b)] }
/* how often a step for an item was tried without getting a single one: a rare find, which the planner counts with its mean */
export function dry(b) { if (b.k !== 'do' || !b.cond || b.cond.t !== 'item') return 0; const s = begun(b); return value(b, stock()) + Math.max(0, gone(b) - (s.sown || 0)) > s.v + 1e-6 ? 0 : b.kind === 'combat' ? runs_(b) - s.runs : s.n }
/* one action of a skill is over; two trees or rocks at once count by the first tree and by every rock */
export function count(skillId, a) {
  const b = S.plan && S.plan.blocks[S.plan.ptr]; if (!b || b.k === 'buy' || b.kind === 'combat' || b.kind === 'course' || b.skill !== skillId || activity(b).state !== 'match') return
  if (b.kind === 'altmagic' || a && (b.turns ? true : a.id === b.act.split('&')[0])) begun(b).n++
}
/* {part, have, goal, what} for steps that end with a number of things, otherwise {part, acts, all}: actions, kills or runs since the step began and how many there will be */
export function shown(b, g) {
  if (b.k === 'buy') return { part: g.part }; const c = b.cond, s = begun(b), clip = (x) => (g.done ? 1 : Math.max(0, Math.min(1, x || 0)))
  if (c.t === 'item' || c.t === 'gp' || c.t === 'marks') return { part: clip(g.now / Math.max(1e-9, g.goal)), have: Math.min(Math.floor(g.now + 1e-6), Math.ceil(g.goal)), goal: Math.ceil(g.goal), what: c }
  const n = b.kind === 'combat' ? runs_(b) - s.runs : s.n, rest = (b.n || 0) * (1 - g.part), part = c.t === 'time' ? n / Math.max(1e-9, n + rest) : (g.now - s.v) / (g.goal - s.v || 1e-9)
  return b.kind === 'course' || b.tasks || b.parts ? { part: clip(part) } : { part: clip(part), acts: n, all: Math.round(n + rest) }
}
/* the block cannot be finished any more: too little GP for the purchase, or the materials are used up before the condition is met (less luck than on average) */
export function stuck(b, st) {
  if (b.k === 'buy') return b.gp > funds(st) + 0.5
  if (b.k !== 'do' || !b.needs || !b.needs.length || !(b.n >= 1) || activity(b).state === 'match') return false
  const shop = new Set((b.mats || []).map((m) => m[0])), poor = b.price > funds(st)      // bought materials only count as missing without the GP for them
  const easy = b.easy ? new Set([b.pot, ...(b.tabs || []), ...(b.cons || [])]) : null      // used only as long as there are some
  return b.needs.some(([id, q]) => !(easy && easy.has(id)) && (!shop.has(id) || poor) && b.kind !== 'combat' && q / b.n >= 0.5 && (st.get(id) || 0) < Math.round(q / b.n))
}
/* ---- goals from the town: tasks that are still open, and the casual tasks of this moment. A task that is gone has been handed in (or skipped) */
const kills = (id) => {
  const [a, piece] = id.split('@'), m = game.monsters.getObjectByID(a); if (!m) return 0; if (!piece) return game.stats.monsterKillCount(m)
  for (const k of tasks()) for (const o of k.task.goals.allGoals) if (o.items && o.monster === m && o.items.some((i) => i.id === piece)) return o.progress; return 0      // counts only with that piece worn: the task itself keeps the number
}, realm = () => game.realms.getObjectByID(REALM)
export const monster = (id) => game.monsters.getObjectByID(id.split('@')[0])
let hunted = []; export const setHunted = (l) => { hunted = l }      // monsters whose kills are a goal: counted like items under kills:<id>
export function tasks() {
  const t = game.township; if (!t || !t.tasks) return []; const c = t.casualTasks ? t.casualTasks.currentCasualTasks : []
  return [...c.map((k) => ({ id: k.id, casual: true, task: k })), ...t.tasks.tasks.allObjects.filter((k) => !t.tasks.completedTasks.has(k) && k.goals.allGoals.length).map((k) => ({ id: k.id, casual: false, cat: k.category, task: k }))]
}
const task = (g) => { const t = game.township; if (!t || !t.tasks || g.done) return null; if (g.casual) return t.casualTasks.currentCasualTasks.find((k) => k.id === g.task); const k = t.tasks.tasks.getObjectByID(g.task); return k && !t.tasks.completedTasks.has(k) ? k : null }
export const openTask = (g) => { const k = task(g); return k ? { id: k.id, casual: !!g.casual, cat: k.category, task: k } : null }
/* Equipment that is of use keeps one piece when a task takes some (kko 30.12.): what has a bonus of its own, what is worn in any set, and what nothing makes or sells. Plain pieces go as a whole, ammunition and tablets as well */
let made = null; const makes_ = (i) => { if (!made) { made = new Set(); for (const s of [game.smithing, game.fletching, game.crafting, game.runecrafting]) if (s) for (const a of s.actions.allObjects) made.add(a.product); for (const p of game.shop.purchases.allObjects) for (const z of p.contains.items) made.add(z.item); for (const l of game.bank.itemUpgrades.values()) for (const u of l) made.add(u.upgradedItem) } return made.has(i) }
const clad = new Set(), some = (l) => !!l && (l.length > 0 || l.size > 0)
export const dear = (i) => i instanceof EquipmentItem && some(i.validSlots) && !i.validSlots.some((z) => z.allowQuantity) && (some(i.modifiers) || some(i.conditionalModifiers) || some(i.specialAttacks) || some(i.combatEffects) || !!i.providedRunes && some(i.providedRunes) || clad.has(i) || game.combat.player.equipmentSets.some((s) => s.equipment.checkForItem(i)) && !!clad.add(i) || !makes_(i))      // (clad: once worn it stays of use, so that the tasks do not change with every step)
const single = (i) => { const l = game.shop.purchases.allObjects.filter((p) => p.contains.items.some((z) => z.item === i)); return l.length > 0 && l.every((p) => p.defaultBuyLimit === 1) }
/* what a task asks for: {kind, id, have, need, all: the same as a total of the character, can}. Casual tasks count from the moment they came up. Items have to lie in the bank, worn ones do not count */
const BARE = { items: { includes: () => true }, fights: { includes: () => true }, skills: { indexOf: () => 0 }, levels: [99] }      // before the tables are there nothing is known to be out of reach
export function parts(k, st = stock()) {
  const T = meta || BARE, casual = game.township.casualTasks.currentCasualTasks.includes(k)
  return k.goals.allGoals.map((o) => {
    const need = o.quantity; if (o.item) { const q = game.bank.getQty(o.item), all = st.get(o.item.id) || 0, stay = dear(o.item) && !k.rewards?.items.some((z) => z.item === o.item) ? 1 : 0, have = Math.max(0, Math.min(q, Math.floor(all + 1e-6) - stay)), once = stay > 0 && single(o.item); return { kind: 'item', id: o.item.id, obj: o.item, have, need, stay, once, all: need + Math.max(stay, all - q), can: T.items.includes(o.item.id) && !once } }
    if (o.monster) { const n = kills(o.monster.id), own = casual && !o.items, have = own || o.items ? o.progress : n; return { kind: 'kills', id: o.monster.id + (o.items ? `@${o.items[0].id}` : ''), obj: o.monster, have, need, all: own ? n + Math.max(0, need - have) : need, can: T.fights.includes(o.monster.id) && (!o.items || o.items.length === 1 && T.items.includes(o.items[0].id)), items: o.items } }
    if (o.skill) { const have = casual ? o.progress : o.skill.xp, s = T.skills.indexOf(o.skill.id); return { kind: 'xp', id: o.skill.id, obj: o.skill, have, need, all: casual ? o.skill.xp + Math.max(0, need - have) : need, can: s >= 0 && T.levels[s] > 1 } }
    return { kind: 'other', id: '', obj: k, have: o.checkIfMet() ? 1 : 0, need: 1, all: 1, can: false }
  })
}
/* The tasks for the planner, each as something that is bought once: its price are the items, it asks for kills and XP, and it brings what the game gives for it. The chosen ones, and all others that are open: where what one of them brings makes the plan shorter, it is handed
   in as well. Of those that are not chosen none that takes seeds (kko 27.12.) */
const keyOf = (k, casual) => `task:${casual ? 'c' : 't'}:${k.id}`, taskOf = (key) => { const [, c, ...id] = key.split(':'), g = { task: id.join(':'), casual: c === 'c' }; return { ...g, k: task(g) } }
export const jobKey = (k) => keyOf(k.task, k.casual)
export const jobOf = (key) => { const z = taskOf(key); return z.k && { task: z.k, casual: z.casual, cat: z.k.category } }
export function gives(k, casual) {      // [[item, number], ..] and GP
  const l = [], t = game.township; let gp = 0; if (!k.rewards) return { l, gp }; const plus = (c) => { try { return game.modifiers.getValue('melvorD:flatCurrencyGain', c.modQuery) || 0 } catch { return 0 } }
  for (const { currency: c, quantity } of casual ? t.casualTasks.mapCurrencyRewards(k.rewards.currencies) : k.rewards.currencies) if (c === game.gp) gp += quantity + plus(c); else if (c === game.slayerCoins) l.push(['currency:SlayerCoins', quantity + plus(c)])
  for (const z of k.rewards.items) l.push([z.item.id, z.quantity]); return { l, gp }
}
export function jobs(goals) {
  if (!meta || !meta.tasks) return []; const t = game.township, st = stock(), mine = goals.filter((g) => g.t === 'task' && task(g)), out = []; const free = !!t && !!t.townData && t.townData.townCreated && t.isUnlocked !== false
  for (const k of tasks()) {
    const asked = mine.some((g) => g.task === k.id && !!g.casual === k.casual); if (!asked && !free) continue; const l = parts(k.task, st); if (!l.every((p) => p.can)) continue; if (!asked && l.some((p) => p.kind === 'item' && seed(p.id))) continue
    const { l: give, gp } = gives(k.task, k.casual); if (!asked && !give.length && !(gp > 0)) continue
    out.push({ key: keyOf(k.task, k.casual), asked, cost: l.filter((p) => p.kind === 'item').map((p) => [p.id, p.need, p.need + p.stay + (p.id === TOKEN ? given(slots()) : 0)]), kills: l.filter((p) => p.kind === 'kills' && p.have < p.need).map((p) => [p.id, p.all]), xp: l.filter((p) => p.kind === 'xp' && p.have < p.need).map((p) => [p.id, p.all]), give, gp })
  } return out
}
/* the goals for the planner once more, with every chosen task that it knows as one thing (it takes its items away and brings its reward); null: there is none */
export const aims = (goals, l) => { const own = goals.map((g) => (g.t === 'task' && task(g) ? `task:${g.casual ? 'c' : 't'}:${g.task}` : '')), has = new Set(l.map((x) => x.key)); if (!own.some((k) => has.has(k))) return null; return [...plain(goals.filter((_, n) => !has.has(own[n]))), ...[...new Set(own)].filter((k) => has.has(k)).map((key) => ({ t: 'own', key }))] }
/* the pool of a skill: XP for so many percent, and how far the game lets it grow (mods can raise that) */
export const poolXP = (g) => g.pct * skill(g.skill).getBaseMasteryPoolCap(realm()) / 100
export const poolTop = (id) => { const k = skill(id), r = realm(); return Math.max(1, Math.floor(100 * k.getMasteryPoolCap(r) / k.getBaseMasteryPoolCap(r) + 1e-9)) }
/* goals in the words of the planner: tasks fall apart into items, XP and kills. Every task takes its items away when it is handed in, so they are added up */
export function plain(goals) {
  const out = [], sum = new Map(), st = stock(), plus = (id, q) => sum.set(id, (sum.get(id) || 0) + q), most_ = new Map(), worn = new Map()
  for (const g of goals) {
    if (g.t === 'item') most_.set(g.item, Math.max(most_.get(g.item) || 0, g.qty)); else if (g.t !== 'task') { out.push(g); continue } else { const k = task(g); if (k) for (const p of parts(k, st)) { if (p.kind === 'item') { plus(p.id, p.need); worn.set(p.id, p.all - p.need) } else if (p.have < p.need && p.can) out.push(p.kind === 'xp' ? { t: 'xp', skill: p.id, xp: p.all } : { t: 'kills', monster: p.id, qty: p.all }) } }
  }
  for (const [id, q] of most_) if (!sum.has(id)) out.push({ t: 'item', item: id, qty: q }); for (const [id, q] of sum) out.push({ t: 'item', item: id, qty: q + Math.max(worn.get(id), most_.get(id) || 0) }); return out
}
export function goalPart(g, st) {
  switch (g.t) {
    case 'xp': return [skill(g.skill).xp, g.xp]; case 'kills': return [kills(g.monster), g.qty]; case 'pool': return [skill(g.skill).getMasteryPoolXP(realm()), poolXP(g)]
    case 'task': { const k = task(g); if (!k) return [1, 1]; const l = parts(k, st); let a = 0; for (const p of l) a += Math.min(1, p.have / p.need); return [l.every((p) => p.have >= p.need) ? 1 : Math.min(0.999, a / l.length), 1] }
    case 'level': return [skill(g.skill).xp, xpFor(g.level)]; case 'item': return [st.get(g.item) || 0, g.qty]; case 'gp': return [game.gp.amount, g.qty]; case 'mastery': return [mastery(g.skill, g.action), xpFor(g.level)]
    case 'dungeon': return [st.get('cleared:' + g.dungeon) || 0, g.qty]; case 'own': return [owned(g.key) || built(g) ? 1 : 0, 1]
    case 'all': { let a = 0, b = 0; for (const s of meta.allSkills) { a += Math.min(level(skill(s).xp), g.level); b += g.level } if (g.mastery) for (const [id, sk] of meta.mids) { a += level(mastery(sk, id)); b += 99 } return [a, b] }
  } return [0, 1]
}

/* ---- what the character is doing: {state: 'match' | 'other' | 'idle', name, media} */
/* what is running, as a text: skill and recipe */
export function doing() {
  const a = game.activeAction; if (!a) return ''; let x = null; try { x = a === game.combat ? a.selectedMonster || a.selectedArea : a === game.woodcutting ? null : a === game.mining ? a.selectedRock : a === game.thieving ? a.currentNPC : a === game.astrology ? a.studiedConstellation : a === game.altMagic ? a.selectedSpell : a === game.agility ? null : a.masteryAction } catch { /* without a selected recipe */ }
  return [a.id, x ? x.id : a === game.woodcutting ? [...a.activeTrees].map((t) => t.id).join('&') : ''].join('|')
}
/* the item that a spell of Alternative Magic is cast on. The runes it costs are in the list of inputs as well, and some spells take any item: a rune is only meant when nothing else is there */
export function target(b) {
  const s = game.altMagic, a = s.actions.getObjectByID(b.act); if (!a) return null; const list = s.getSpellItemSelection(a), l = (b.inp || []).map(item).filter((x) => list.includes(x)), runes = new Set([...a.runesRequired || [], ...a.runesRequiredAlt || []].map((r) => r.item)); return l.find((x) => !runes.has(x)) || l[0] || null
}
export function activity(b) {
  const a = game.activeAction; if (!a) return { state: 'idle' }
  let name = a.name || '', m = a.media, match = false
  try {
    if (a === game.combat) {
      const mon = game.combat.selectedMonster, area = game.combat.selectedArea; name = mon ? mon.name : ''; m = mon ? mon.media : pic('assets/media/skills/combat/combat.png')
      if (b && b.dungeon === EVENT) match = !!game.combat.isEventActive; else if (area && b && b.dungeon) { match = area.id === b.dungeon.split('/')[0] && (!stronghold(b.dungeon) || game.combat.strongholdTier === tier(b.dungeon)); if (match) { name = area.name; m = area.media } } else match = !!(b && mon && (b.tasks ? b.sets.some((x) => x.mon === mon.id) || mon === game.combat.slayerTask.monster : b.mon && mon.id === b.mon))
    } else if (a === game.agility) match = !!b && b.kind === 'course'
    else if (a === game.woodcutting) { const l = [...a.activeTrees], w = b && b.skill === a.id && b.act ? b.act.split('&') : []; match = w.length > 0 && w.length === l.length && l.every((t) => w.includes(t.id)); if (l[0]) { name = l.map((t) => t.name).join(' + '); m = l[0].media } }
    else if (a === game.mining && b && b.turns) { const r = a.selectedRock; if (r) { name = r.name; m = r.media; match = b.skill === a.id && (b.act.split('&').includes(r.id) || b.turns.includes(r.id)) } }
    else { const x = a === game.thieving ? a.currentNPC : a === game.astrology ? a.studiedConstellation : a === game.altMagic ? a.selectedSpell : a.masteryAction; if (x) { name = x.name; m = x.media; match = !!b && b.act === x.id && (b.kind === 'altmagic') === (a === game.altMagic) && (b.kind === 'altmagic' ? !a.selectedConversionItem || (target(b) || a.selectedConversionItem) === a.selectedConversionItem : b.skill === a.id) } }
  } catch { /* an activity without a selected recipe */ }
  return { state: b && b.k === 'do' && match ? 'match' : 'other', name, media: m }
}

/* ---- name, picture and page of a block */
export function look(b) {
  if (b.k === 'buy') {
    if (b.slots) { const p = game.shop.purchases.getObjectByID(SLOT); return { name: p.name, media: p.media, page: 'melvorD:Shop' } } if (b.raze !== undefined) return { name: game.agility.name, media: game.agility.media, page: 'melvorD:Agility' }
    if (b.own) { const l = b.own.map(upgrade), u = l[l.length - 1]; return { name: u.name, media: u.media, page: u.page, up: u } }
    const i = item(b.item) || bought(b.item) || chest(b.item); return { name: i ? i.name : b.item, media: media(i), page: b.cost && b.cost.length ? 'melvorD:Bank' : 'melvorD:Shop' }
  }
  if (b.kind === 'course') return { name: game.agility.name, media: game.agility.media, page: 'melvorD:Agility' }
  if (b.tasks) { const c = loose(game.combat.slayerTask.categories, b.tasks); return { name: `${game.slayer.name}: ${c ? c.name : b.tasks}`, media: game.slayer.media, page: 'melvorD:Combat', badge: pic('assets/media/skills/combat/combat.png') } }
  if (b.kind === 'combat') { const o = b.dungeon ? dungeon(b.dungeon) : game.monsters.getObjectByID(b.mon); return { name: o ? (b.dungeon && stronghold(b.dungeon) ? o.getTierName(tier(b.dungeon)) : o.name) : b.mon || b.dungeon, media: media(o), page: 'melvorD:Combat', badge: pic('assets/media/skills/combat/combat.png') } }
  const a = action(b.skill, b.act, b.kind), s = b.kind === 'altmagic' ? game.altMagic : skill(b.skill), pg = b.kind === 'altmagic' ? 'melvorF:AltMagic' : [...game.pages.allObjects].find((p) => p.skills && p.skills[0] === skill(b.skill) && p.id !== 'melvorD:Combat')
  return { name: a ? (b.act.includes('&') ? trees(b).map((x) => x.name).join(' + ') : a.name) : b.act, media: media(a), badge: s.media, skill: s.name, page: typeof pg === 'string' ? pg : pg && pg.id }
}
/* herbs of a potion: they come from Farming, which the planner leaves out */
export function herbs(b) { if (b.skill !== 'melvorD:Herblore' || b.k !== 'do') return []; const a = action(b.skill, b.act); if (!a || !a.itemCosts) return []; const got = new Set((b.needs || []).map((n) => n[0])); return a.itemCosts.filter((c) => !got.has(c.item.id) && c.item.id.endsWith('_Herb')).map((c) => [c.item.id, Math.ceil(c.quantity * b.n)]) }
export function open(page) { const p = game.pages.getObjectByID(page); if (p) changePage(p) }

/* where something comes from that no step of the planner can bring */
export function origin(kind, id) {
  if (kind === 'skill' || id === 'skill:melvorD:Township') return /Farming/.test(id) ? 'farm' : /Township/.test(id) ? 'town' : /^melvor(D|F|Base):/.test(id) ? 'demo' : 'expansion'
  if (kind !== 'item') return 'none'; const it = item(id); if (!it) return /^melvor(TotH|AoD|ItA):/.test(id) ? 'expansion' : 'none'
  const T = game.township, has = (l) => [...l || []].some((z) => (z.item || z) === it), f = game.farming
  if (f && f.actions.allObjects.some((a) => a.product === it || a.seedCost && a.seedCost.item === it)) return 'farm'
  if (T && ([...(T.itemConversions && T.itemConversions.fromTownship || new Map()).values()].some(has) || T.tasks && T.tasks.tasks.allObjects.some((x) => has(x.rewards.items))) || game.shop.purchases.allObjects.some((p) => /Township/.test(p.category.id) && has(p.contains.items))) return 'town'
  if (/:Township_Skillcape$/.test(id)) return 'town'; if (/:Cape_of_Completion$/.test(id)) return 'whole'; if (it.golbinRaidExclusive) return 'raid'; return /^Events/.test(it.category) || /Birthday|Party|Christmas/.test(id) ? 'event' : 'none'
}
