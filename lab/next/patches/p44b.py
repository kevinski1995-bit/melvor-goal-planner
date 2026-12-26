# p44b: all objects of a kind get the same layout (no new compilation whenever another layout turns up)
import sys
d=sys.argv[1]
def patch(f,l):
    p=d+'/'+f; s=open(p,encoding='utf8').read()
    for a,b,*n in l:
        n=n[0] if n else 1; assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
patch('core.js',[
("const link = T => {\n  if (!T.ext || T.linked) return T; for (const a of T.acts) if (a.pair)",
"""/* All objects of a kind have the same properties in the same order (undefined where there were none). The engine compiles a function for the layouts that it has met and starts anew with every further one: with 50 layouts of monsters and
   37 of actions that never ended, half of the computing time went into it. more: what they get only later */
const even = (l, more = []) => { const keys = [...new Set([...l.flatMap(o => Object.keys(o)), ...more])], blank = '{' + keys.map(k => JSON.stringify(k) + ':null').join() + '}'; return l.map(o => { const n = JSON.parse(blank); for (const k of keys) n[k] = o[k]; return n }) }
const alike = T => {
  T.acts = even(T.acts, ['idx', 'owns_', 'wear', 'foeM', 'two', 'turns', 'subs_', 'boost', 'mast', 'pool', 'fams', 'gear', 'combos', 'sets', 'rare', 'dun', 'ramp', 'up', 'swap']); for (const a of T.acts) if (a.combos) a.combos = even(a.combos, ['parts_', 'name', 'reqs', 'tabs', 'mods', 'use', 'cons', 'pot', 'gl'])
  T.eq = even(T.eq, ['vec', 'pvec', 'spx', 'by_', 'wm', 'wx']); T.spells = even(T.spells); T.dung = even(T.dung, ['by']); T.boosts = even(T.boosts); const k = Object.keys(T.mon); even(Object.values(T.mon), ['worth_', 'dr_', 'heals']).forEach((m, n) => { T.mon[k[n]] = m })
}
const nostats = () => ({ attackSpeed: 0, stabAttackBonus: 0, slashAttackBonus: 0, blockAttackBonus: 0, rangedAttackBonus: 0, magicAttackBonus: 0, meleeStrengthBonus: 0, rangedStrengthBonus: 0, magicDamageBonus: 0, meleeDefenceBonus: 0, rangedDefenceBonus: 0, magicDefenceBonus: 0, damageReduction: 0 })
const link = T => {
  if (!T.ext || T.linked) return T; alike(T); for (const a of T.acts) if (a.pair)"""),
("    const t = {}, ch = []; for (const [, e] of sl.values())","    const t = nostats(), ch = []; for (const [, e] of sl.values())"),
("items: [...wear.flatMap(i => (T.eq.find(e => e.i === i) || {}).runes || []).map(z => z[0]), ...fam.map(f => T.cfam[f].i), ...(au ? au.runes : []).map(z => z[0]), ...(cu ? cu.runes : []).map(z => z[0]), ...(con >= 0 ? [T.ccons[con].i] : [])] });",
 "items: [...wear.flatMap(i => (T.eq.find(e => e.i === i) || {}).runes || []).map(z => z[0]), ...fam.map(f => T.cfam[f].i), ...(au ? au.runes : []).map(z => z[0]), ...(cu ? cu.runes : []).map(z => z[0]), ...(con >= 0 ? [T.ccons[con].i] : [])], t1: undefined, t2: undefined, t3: undefined });"),
])
patch('arms.js',[("ch = [...P.values()].map(z => z.e), st = {};","ch = [...P.values()].map(z => z.e), st = { attackSpeed: 0, stabAttackBonus: 0, slashAttackBonus: 0, blockAttackBonus: 0, rangedAttackBonus: 0, magicAttackBonus: 0, meleeStrengthBonus: 0, rangedStrengthBonus: 0, magicDamageBonus: 0, meleeDefenceBonus: 0, rangedDefenceBonus: 0, magicDefenceBonus: 0, damageReduction: 0 };")])
