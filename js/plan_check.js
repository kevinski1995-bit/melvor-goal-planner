'use strict'
/* Checks stored plans (runs/plans/*.json): plays them again in a fresh planner and lets the real game engine fight the longest combat steps.
   Writes the readable <goal>.txt and sets checked, engine (share of combat time compared, deviation of XP and kills). node plan_check.js [goal ...] */
const fs = require('fs'), path = require('path'), { Planner } = require('./planner.js'), { Conv } = require('./convert.js'), { engineCfg } = require('./enginecfg.js'), D = path.join(__dirname, '../runs/plans')
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'tables.json'))), hms = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? String(h).replace(/\B(?=(\d{3})+$)/g, "'") + ' h ' : '') + String(m).padStart(h ? 2 : 1, '0') + ' min' + (h ? '' : ' ' + String(s % 60).padStart(2, '0') + ' s') }
const num = x => (x >= 100 ? String(Math.round(x)) : String(+x.toPrecision(3))).replace(/^\d{4,}/, s => s.replace(/\B(?=(\d{3})+$)/g, "'")), nm = x => String(x).split(':').pop().replace(/_/g, ' ')
const cond = (P, u) => ({ xp: () => `bis ${nm(T.skills[u[1]])} Level ${P.level(u[2])}`, have: () => `bis ${num(u[2])}x ${nm(T.items[u[1]])} im Lager`, gp: () => `bis ${num(u[2])} GP (Lager mitgerechnet)`, pool: () => u[2] ? `bis fuer alle Masteries in ${nm(T.skills[u[1]])} zusammen noch ${num(u[2])} Mastery-XP fehlen (Pool abgezogen)` : `bis alle Masteries in ${nm(T.skills[u[1]])} fertig sind (Rest aus dem Mastery-Pool)`, mxp: () => `bis Mastery ${P.level(u[2])}`, marks: () => `bis ${num(u[2])} Marken`, sec: () => `${hms(u[2])} lang`, empty: () => 'bis Vorrat leer', goal: () => 'bis Ziel erreicht' })[u[0]]()
module.exports.check = (sim, g, per = 8) => {
  const f = path.join(D, g + '.json'), d = JSON.parse(fs.readFileSync(f)), P = new Planner(T, T.goals[g], 1), C = new Conv(T), pl = P.plan(d.genes.map(x => C.from(x))); let note = ''
  try { P.simulate(pl) } catch (e) { note = 'laeuft nicht: ' + (e.kind || e.message) } if (!note && Math.abs(pl.T - d.seconds) > 1 + 1e-6 * d.seconds) note = `${pl.T.toFixed(0)} s statt ${d.seconds.toFixed(0)} s`
  const F = [], out = []; if (!note) {
    pl.genes.forEach((x, k) => { if (x.k === 'cut') return; if (x.k === 'ord') { out.push(`${String(out.length + 1).padStart(4)}. ab ${hms(pl.snap[k][0]).padEnd(14)} Mastery-Pool zuerst auf ${nm(T.mids[x.m])}`); return }
      const [t0, s0] = pl.snap[k], steps = [], st = P.copy(s0); if (x.k === 'do') { const a = P.act(x.a); let t = t0; P.watch = (s, r, dt) => { if (a.kind === 'combat') F.push({ st: P.copy(s), a, c: x.c, r, dt }) }; P.play(st, t, x, k, Infinity, steps); P.watch = null }
      const j = C.to(x), what = x.k !== 'do' ? 'Kaufe ' + nm(j[1].replace(/:(\w+):(\d+)$/, ' $1 Stufe $2')) : x.a === 'AGI' ? 'Agility-Parcours laufen' : `${T.pname[x.a] || nm(x.a)}` + (j[2] && j[2] !== 'eat' && j[2] !== 'rest' ? ` [${j[2].split(/[+|]/).map(nm).join(', ')}]` : '')
      const worn = steps.length && P.act(x.a).kind === 'combat' ? steps[steps.length - 1][2].worn.map(i => nm(T.items[i])).join(', ') : ''
      const sold = pl.logs[k].filter(l => l[0] === 'sell').map(l => `${num(l[2])}x ${nm(T.items[l[1]])}`); out.push(`${String(out.length + 1).padStart(4)}. ab ${hms(t0).padEnd(14)} ${what}${x.k === 'do' ? ', ' + cond(P, x.u) + ` (Dauer ${hms(pl.snap[k + 1][0] - t0)}${x.p && !P.goal.mxp.length && x.a !== 'AGI' && P.act(x.a).m >= 0 ? ', Mastery-Pool auf diese Aktion ausgeben' : ''})` : ''}${worn ? `\n        Ausruestung: ${worn}` : ''}${sold.length ? `\n        vorher verkaufen: ${sold.join(', ')}` : ''}`)
    })
  }
  let tot = 0, chk = 0, dx = 0, dk = 0, worst = ''; for (const z of F) tot += z.dt; const seen = new Map(), bad = []
  for (const z of F) { if (z.a.dung !== undefined) continue; const k = z.a.key + z.c + z.r.worn.join(), y = seen.get(k); if (!y) seen.set(k, { ...z, one: z.dt }); else { y.dt += z.dt; if (z.dt > y.one) Object.assign(y, { st: z.st, r: z.r, one: z.dt }) } }   // one comparison for each monster + gear, weighted by all of its time
  for (const z of [...seen.values()].sort((a, b) => b.dt - a.dt).slice(0, per)) {
    let e; try { e = sim(engineCfg(P, z.st, z.a, z.c, z.r, z.r.aps * 3600 < 60 ? 12 : 4, [])) } catch (x) { e = { err: x.message } } if (e.err || !e.selected) { bad.push(z.a.key + ' ' + (e.err || 'Monster nicht waehlbar')); continue }
    const kills = z.r.aps * 3600 / e.killsPerHour - 1, main = z.r.xp * 3600 / (e.xpPerHour[T.skills[z.a.skill].split(':')[1]] || NaN) - 1; chk += z.dt; dk += z.dt * kills; dx += z.dt * main; if (!(Math.abs(kills) < 0.08) || !(Math.abs(main) < 0.08)) bad.push(`${z.a.key.slice(7)} ${P.vars[z.c].name} Kills ${(100 * kills).toFixed(1)} % XP ${(100 * main).toFixed(1)} % [${z.r.worn.map(i => nm(T.items[i])).join(', ')}]`)
  }
  const now = JSON.parse(fs.readFileSync(f)), eng = F.length ? { hours: tot / 3600, compared: chk / tot, kills: dk / chk, xp: dx / chk, bad } : null
  fs.writeFileSync(f.slice(0, -4) + 'txt', `Plan ${g}: ${hms(d.seconds)}, ${pl.genes.filter(x => x.k !== 'cut').length} Bloecke\n${note ? 'ACHTUNG: ' + note + '\n' : ''}${eng ? `Spiel-Engine: ${(100 * eng.compared).toFixed(0)} % der Kampfzeit verglichen, Abweichung XP ${(100 * eng.xp).toFixed(1)} %, Kills ${(100 * eng.kills).toFixed(1)} %\n` : ''}\n${out.join('\n')}\n`)
  if (now.seconds === d.seconds) { Object.assign(now, { replay_ok: !note, checked: d.seconds, note, engine: eng }); fs.writeFileSync(f + '.tmpc', JSON.stringify(now)); fs.renameSync(f + '.tmpc', f) } return { g, note, eng }
}
if (require.main === module) {
  const { modelOf } = require('./core.js'), L = process.argv.length > 2 ? process.argv.slice(2) : fs.readdirSync(D).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).filter(g => { const d = JSON.parse(fs.readFileSync(path.join(D, g + '.json'))); return T.goals[g] && d.model === modelOf(T.goals[g]) && d.checked !== d.seconds })
  require('../engine/combatsim/run.js')().then(sim => { let n = 0, b = 0; for (const g of L) { const r = module.exports.check(sim, g); n++; if (r.note || r.eng && r.eng.bad.length) { b++; console.log(g, r.note, r.eng ? r.eng.bad.join(' ; ') : '') } } console.log(n, 'checked,', b, 'with remarks') })
}
