// pclong.js <pc/js/> <plan name> <hours> <min |dev| in % to look at> [top n]: single fights of a stored plan, model against the engine for a longer time; prints all numbers that could differ
const [, , J, g, HS = 24, MIN = 5, TOP = 12] = process.argv, fs = require('fs'), { Planner } = require(J + 'planner.js'), { Conv } = require(J + 'convert.js'), { engineCfg } = require(J + 'enginecfg.js')
const T = JSON.parse(fs.readFileSync(J + 'tables.json')), d = JSON.parse(fs.readFileSync(J + '../runs/plans/' + g + '.json')), P = new Planner(T, T.goals[g], 1), C = new Conv(T), pl = P.plan(d.genes.map(x => C.from(x))), nm = i => T.items[i].split(':').pop()
require('/home/user/gpd/engine/combatsim/run.js')().then(sim => {
  P.simulate(pl); const F = []
  pl.genes.forEach((x, k) => { if (x.k !== 'do') return; const a = P.act(x.a); if (a.kind !== 'combat' || a.dung !== undefined || a.tasks !== undefined || a.event) return; const st = P.copy(pl.snap[k][1]); let t = pl.snap[k][0]; P.watch = (s, r, dt) => F.push({ st: P.copy(s), a, c: x.c, r, dt, k }); P.play(st, t, x, k, Infinity, []); P.watch = null })
  const seen = new Map(); for (const z of F) { const k = z.a.key + z.c + z.r.worn.join(), y = seen.get(k); if (!y) seen.set(k, { ...z, one: z.dt }); else { y.dt += z.dt; if (z.dt > y.one) Object.assign(y, { st: z.st, r: z.r, one: z.dt }) } }
  for (const z of [...seen.values()].sort((a, b) => b.dt - a.dt).slice(0, +TOP)) {
    const e = sim(engineCfg(P, z.st, z.a, z.c, z.r, +HS, [])); const dev = 100 * (z.r.aps * 3600 / e.killsPerHour - 1)
    console.log(`${z.a.key.slice(7)} ${P.vars[z.c].name} ${(z.dt / 3600).toFixed(1)} h kills/h model ${(z.r.aps * 3600).toFixed(2)} engine ${e.killsPerHour?.toFixed(2)} dev ${dev.toFixed(1)} % n ${(e.killsPerHour * HS).toFixed(0)} ${e.err || ''}`)
    if (Math.abs(dev) >= +MIN) console.log('    worn', z.r.worn.map(nm).join(' '), '| lv', P.cs.map(s => P.level(z.st.xp[s])).join('/'), '| engine', JSON.stringify(e).slice(0, 700))
  }
})
