/* For which goal each step of a plan is done, and why. The planner does not say it, so it is read from the steps, from the last one to the first: a step serves the goal that it ends with, otherwise the goal of the next step that uses what it brings (an item, a level, a tablet, GP).
   goals: [[key, goal in the words of the planner], ...], see `split`. helps(b): the skills that a purchase makes better. plots(b): the seeds of a step are for the herb plots. A step that no later one can be named for is SHARED: it is never put to a goal by guess.
   Returns for each step [key of its goal, number of the step that it is made for or undefined if it works on the goal itself] */
export const SHARED = 'shared'
const HERB = 'melvorD:Herblore'
export function serves(blocks, goals, xpFor, helps = () => [], plots = () => false) {
  const item = new Map(), train = new Map(), out = new Array(blocks.length), own = new Map(), mine = new Set(); let gp
  const first = (m, k, n) => { if (!m.has(k)) m.set(k, [n]) }
  for (const [n, g] of goals) { if (g.skill) mine.add(`${n}|${g.skill}`); switch (g.t) {
    case 'item': first(item, g.item, n); break; case 'kills': first(item, 'kills:' + g.monster, n); break; case 'dungeon': first(item, 'cleared:' + g.dungeon, n); break; case 'own': first(own, g.key, n); break; case 'gp': gp = [n]; break
    case 'level': case 'xp': { const t = g.xp || xpFor(g.level), l = train.get(g.skill) || []; l.push([t, [n]]); train.set(g.skill, l.sort((a, b) => a[0] - b[0])); break }
    case 'mastery': case 'pool': first(item, `${g.t}:${g.skill}`, n)
  } }
  const use = new Map(), skill = new Map(); let cash, most = 0      // GP are earned for the dearest purchase before the next time that GP are earned
  /* a goal on experience counts for a step that starts below it */
  const level = (s, xp) => { const l = train.get(s); const z = l && l.find((x) => xp < x[0] - 1); return z && z[1] }, get = (m, k) => m.get(k), pick = (...l) => l.find((n) => n !== undefined)
  for (let i = blocks.length - 1; i >= 0; i--) {
    const b = blocks[i], c = b.cond || {}; let n
    if (b.k === 'buy') n = b.slots ? undefined : pick(...(b.own || []).map((k) => get(own, k)), get(use, b.item), get(item, b.item), helps(b).map((s) => get(skill, s)).filter(Boolean).sort((a, b) => a[1] - b[1])[0])
    else {
      const from = (b.xp1 || 0) - (b.xp || 0), s = c.skill || b.skill
      if (c.t === 'item') n = pick(get(item, c.item), get(use, c.item), plots(b) ? pick(get(skill, HERB), level(HERB, 0)) : undefined)
      else if (c.t === 'mastery' || c.t === 'fill') n = pick(get(item, (c.t === 'fill' ? 'pool:' : 'mastery:') + c.skill), get(skill, c.skill))
      else if (c.t === 'marks') n = pick(get(use, c.mark), get(skill, 'melvorD:Summoning'), level('melvorD:Summoning', 0))
      if (n === undefined && b.money) n = pick(cash, gp)
      if (n === undefined && c.t === 'xp') n = s === b.skill ? level(s, from) : pick(level(s, 0), get(skill, s))
      if (n === undefined && b.kind === 'combat') n = pick(get(item, 'kills:' + b.mon), get(item, 'cleared:' + b.dungeon))
      if (n === undefined) n = pick(get(use, b.product), get(item, b.product), level(b.skill, from), get(item, 'pool:' + b.skill), get(item, 'mastery:' + b.skill), get(skill, b.skill))
    }
    /* a step of the skill that the goal is about needs no reason */
    const [key, via] = n || [SHARED], me = [key, i]; out[i] = [key, via !== undefined && b.skill && mine.has(`${key}|${b.skill}`) ? undefined : via]
    if (b.k === 'buy') { if (b.gp > 0 && b.gp >= most) { cash = me; most = b.gp } } else if (b.skill) { if (b.money) most = 0; skill.set(b.skill, me); if (c.skill) skill.set(c.skill, me) }
    for (const [k] of (b.needs || []).concat(b.cost || [])) use.set(k, me); for (const k of (b.gear || []).concat(b.tabs || [], b.pot || [])) use.set(k, me)
  }
  /* a purchase for all goals between two steps of one goal does not break up its group */
  for (let i = 0; i < out.length; i++) if (out[i][0] === SHARED) { let j = i, buys = true; for (; j < out.length && out[j][0] === SHARED; j++) buys &&= blocks[j].k === 'buy'; if (buys && i && j < out.length && out[i - 1][0] === out[j][0]) for (let k = i; k < j; k++) out[k] = [out[j][0], out[k][1] ?? SHARED]; i = j }
  return out
}
/* the planner itself says which goals a step serves (aims: numbers in the list of goals that it was given, the one reached first in front) and for which later step (why): that counts more than what is read from the steps. A goal on all skills is one goal for it and nearly every step serves it, there l, what `serves` says, is finer, unless the planner names the skill: [number, skill]. Those skills are not listed as further goals of a step, there are too many of them */
const FIELDS = ['skill', 'item', 'monster', 'dungeon', 'key', 'action', 'level']
export const keys = (list, goals) => list.map((x) => (x.t === 'all' ? [...new Set(goals.map((g) => g[0]).filter((k) => k.includes(' ')))] : goals.filter(([, g]) => g.t === x.t && FIELDS.every((f) => g[f] === x[f])).map((g) => g[0]).slice(0, 1)))
const at_ = (ks, j) => (Array.isArray(j) ? (ks[j[0]] || []).filter((k) => k.split(' ')[1] === j[1]) : ks[j] || [])
export function told(blocks, l, list, goals) {
  if (!list || !blocks.some((b) => b.aims && b.aims.length)) return l; const ks = keys(list, goals), mine = new Set(goals.filter((g) => g[1].skill).map(([k, g]) => `${k}|${g.skill}`))
  return blocks.map((b, i) => {
    const c = (b.aims || []).map((j) => at_(ks, j)).filter((k) => k.length); if (!c.length) return l[i]; const more = [...new Set(c.filter((z) => z.length < 2 && !z[0].includes(' ')).map((z) => z[0]))]; if (c.some((z) => z.length > 1) && l[i][0] !== SHARED) return [l[i][0], l[i][1], more]
    const k = c[0]; let key = k.length < 2 ? k[0] : k.find((z) => z.split(' ')[1] === b.skill) || SHARED
    /* beyond the level of a goal on all skills it trains for a goal of its own on that skill */
    if (key.endsWith(` ${b.skill}`) && b.cond && b.cond.t === 'xp' && b.cond.skill === b.skill) { const all = goals.find((g) => g[0] === key && g[1].level), far = all && b.cond.level > all[1].level && goals.find(([n, g]) => !n.includes(' ') && g.skill === b.skill && g.t === 'level' && g.level >= b.cond.level); if (far) key = far[0] }
    return [key, b.why > i && blocks[b.why] && !(b.skill && mine.has(`${key}|${b.skill}`)) ? b.why : undefined, more.filter((z) => z !== key)]
  })
}
/* when each goal is reached, in seconds from the start of the plan: Map of number of the goal -> seconds */
export function times(ends, list, goals) { const o = new Map(); if (ends && list) { const ks = keys(list, goals); for (const [j, t] of ends) for (const k of at_(ks, j)) { const n = +k.split(' ')[0]; o.set(n, Math.max(o.get(n) || 0, t)) } } return o }
/* neighbours with the same goal: [[goal, first step, how many], ...] */
export const runs = (l) => { const o = []; l.forEach((n, i) => { const z = o[o.length - 1]; if (z && z[0] === n) z[2]++; else o.push([n, i, 1]) }); return o }
/* a long plan changes between its goals all the time (194 times in 728 steps), so short stretches join the next long one. What counts as short grows with the distance: fine for the next hours, coarse for later. time(i): the seconds that step i takes.
   Returns [[stretches of `runs`], ...]; up to FEW stretches stay as they are */
const FEW = 12, SHORT = 900, FAR = 0.12
export function chapters(l, time) {
  if (l.length <= FEW) return l.map((r) => [r]); const o = []; let at = 0, sum = 0, cur = []
  for (const r of l) { cur.push(r); for (let i = r[1]; i < r[1] + r[2]; i++) sum += time(i); if (sum >= Math.max(SHORT, FAR * at)) { o.push(cur); at += sum; sum = 0; cur = [] } }
  if (cur.length) if (o.length) o[o.length - 1].push(...cur); else o.push(cur); return o
}
/* the goals as [[key, goal in the words of the planner], ...]: a goal on all skills is one for every skill, a task is all that it asks for. The key is [number of the goal, skill] as text */
export const split = (goals, skills, plain) => goals.flatMap((g, i) => g.t === 'all' ? skills.flatMap((s) => [[`${i} ${s}`, { t: 'level', skill: s, level: g.level }], ...(g.mastery ? [[`${i} ${s}`, { t: 'mastery', skill: s }]] : [])]) : (g.t === 'task' ? [...plain([g]), ...['t', 'c'].map((c) => ({ t: 'own', key: `task:${c}:${g.task}` }))] : [g]).map((x) => [`${i}`, x]))
