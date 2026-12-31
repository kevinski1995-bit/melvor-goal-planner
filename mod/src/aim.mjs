/* For which goal each step of a plan is done. The planner does not say it, so it is read from the steps, from the last one to the first: a step serves the goal that it ends with, otherwise what a later step uses of it, otherwise the next step.
   goals: [[key, goal in the words of the planner], ...], see `split`. What is bought serves the next step that names it, or simply the next one.
   Returns for each step the key of its goal */
export function serves(blocks, goals, xpFor) {
  const item = new Map(), train = new Map(), out = new Array(blocks.length), own = new Map(); let gp
  const first = (m, k, n) => { if (!m.has(k)) m.set(k, n) }
  for (const [n, g] of goals) switch (g.t) {
    case 'item': first(item, g.item, n); break; case 'kills': first(item, 'kills:' + g.monster, n); break; case 'dungeon': first(item, 'cleared:' + g.dungeon, n); break; case 'own': first(own, g.key, n); break; case 'gp': gp = n; break
    case 'level': case 'xp': { const t = g.xp || xpFor(g.level), l = train.get(g.skill) || []; l.push([t, n]); train.set(g.skill, l.sort((a, b) => a[0] - b[0])); break }
    case 'mastery': case 'pool': first(item, `${g.t}:${g.skill}`, n)
  }
  const use = new Map(), skill = new Map(); let next, cash
  /* a goal on experience counts for a step that starts below it */
  const level = (s, xp) => { const l = train.get(s); const z = l && l.find((x) => xp < x[0] - 1); return z && z[1] }, get = (m, k) => m.get(k)
  for (let i = blocks.length - 1; i >= 0; i--) {
    const b = blocks[i], c = b.cond || {}, pick = (...l) => l.find((n) => n !== undefined); let n
    if (b.k === 'buy') n = pick(...(b.own || []).map((k) => get(own, k)), get(use, b.item), get(item, b.item), next, cash)
    else {
      const from = (b.xp1 || 0) - (b.xp || 0), s = c.skill || b.skill
      if (c.t === 'item') n = pick(get(item, c.item), get(use, c.item))
      else if (c.t === 'mastery' || c.t === 'fill') n = pick(get(item, (c.t === 'fill' ? 'pool:' : 'mastery:') + c.skill), get(skill, c.skill))
      else if (c.t === 'marks') n = pick(get(use, c.mark), get(skill, 'melvorD:Summoning'), level('melvorD:Summoning', 0))
      if (n === undefined && b.money) n = pick(cash, gp)
      if (n === undefined && c.t === 'xp') n = s === b.skill ? level(s, from) : pick(level(s, 0), get(skill, s))
      if (n === undefined && b.kind === 'combat') n = pick(get(item, 'kills:' + b.mon), get(item, 'cleared:' + b.dungeon))
      if (n === undefined) n = pick(get(use, b.product), get(item, b.product), level(b.skill, from), get(item, 'pool:' + b.skill), get(item, 'mastery:' + b.skill), get(skill, b.skill), next)
    }
    out[i] = n; if (n === undefined) continue; next = n
    if (b.k === 'buy') { if (b.gp > 0) cash = n } else if (b.skill) { skill.set(b.skill, n); if (c.skill) skill.set(c.skill, n) }
    for (const [k] of (b.needs || []).concat(b.cost || [])) use.set(k, n); for (const k of (b.gear || []).concat(b.tabs || [], b.pot || [])) use.set(k, n)
  }
  /* what is left at the end serves the last goal that is known */
  let last = next; for (let i = blocks.length - 1; i >= 0; i--) if (out[i] === undefined) out[i] = last; else last = out[i]; return out
}
/* neighbours with the same goal: [[goal, first step, how many], ...] */
export const runs = (l) => { const o = []; l.forEach((n, i) => { const z = o[o.length - 1]; if (z && z[0] === n) z[2]++; else o.push([n, i, 1]) }); return o }
/* the goals as [[key, goal in the words of the planner], ...]: a goal on all skills is one for every skill, a task is all that it asks for. The key is [number of the goal, skill] as text */
export const split = (goals, skills, plain) => goals.flatMap((g, i) => g.t === 'all' ? skills.flatMap((s) => [[`${i} ${s}`, { t: 'level', skill: s, level: g.level }], ...(g.mastery ? [[`${i} ${s}`, { t: 'mastery', skill: s }]] : [])]) : (g.t === 'task' ? [...plain([g]), ...['t', 'c'].map((c) => ({ t: 'own', key: `task:${c}:${g.task}` }))] : [g]).map((x) => [`${i}`, x]))
