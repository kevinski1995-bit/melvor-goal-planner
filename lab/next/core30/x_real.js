'use strict'
/* the ways to GP at the start of plan p played with the REAL code of the game (engine/combatsim: thieving.js, skill.js ... of the game run headless, N actions each), next to what the planner assumes.
   ONLY=<regexp on the key> N=<actions> BARE=1: without gear, TOP= */
const fs = require('fs'), path = require('path')
module.exports = async ({ P, p, T, out, H }) => {
  const S = '/tmp/m17/engine/combatsim', { run, ctx } = await require(S + '/boot.js')(); for (const f of ['setup.js', 'skills.js']) run(fs.readFileSync(`${S}/${f}`, 'utf8')); run('for (const s of game.skills.allObjects) s.setUnlock(true)')
  const go = c => { ctx.__cfg = c; try { return run('__skill(__cfg)') } catch (e) { return { err: e.stack.split('\n').slice(0, 4).join(' | ') } } }
  const src = fs.readFileSync('/tmp/m17/js60w/skill_check.js', 'utf8'), a0 = src.indexOf('const cfgOf ='), a1 = src.indexOf('/* one state in both'), SK = T.skills, N = +process.env.N || 40000
  const cfgOf = new Function('T', 'P', 'SK', 'N', src.slice(a0, a1) + '; return cfgOf')(T, P, SK, N)
  const st = p.snap[+(process.env.K || 0)][1], sh = i => T.items[i].split(':').pop(), pr = P.prices(st), u = ['gp', 0, 1], only = new RegExp(process.env.ONLY || 'MARAUDER|WOMAN|:MAN|GOLBIN|MERCHANT|BOB_THE|FISHERMAN|CHEF|Raw_Shark|Raw_Carp|Raw_Manta|Raw_Magic', 'i')
  P.src(st, 'gp'); const best = new Map(P.earners(st).map(z => [z[0].key, z])), L = []
  for (const q of P.keys) {
    const a = P.tier(st, q); if (a.kind === 'combat' || a.kind === 'altmagic' || !only.test(a.key) || L.some(z => z.a === a)) continue; const c = (best.get(a.key) || [])[3] || 0, gear = process.env.BARE ? [] : P.gearFor(st, a, c, u), r = P.rec(st, a, c, gear), e = go(cfgOf(st, a, c, gear)); if (e.err) { out(a.key, 'ERR', String(e.err).slice(0, 200)); continue }
    let ms = 0; for (let n = 0; n < r.n; n++) if (r.iq[n] > 0) ms += r.iq[n] * 3600 * pr[r.it[n]]; let es = 0; const it = []; for (const [i, x] of Object.entries(e.items)) { const j = T.items.indexOf(i); if (j < 0 || !(x > 0)) continue; es += x * pr[j]; it.push([j, x, x * pr[j]]) }
    L.push({ a, c, gear, r, e, ms, es, it })
  }
  L.sort((x, y) => (y.e.gp + y.es) - (x.e.gp + x.es)); out('per hour: real = game code played with', N, 'actions | model = planner')
  for (const z of L.slice(0, +(process.env.TOP || 30))) {
    const fl = z.e.fails || 0; out(z.a.key.replace(/melvor\w:/g, '').padEnd(18), 'coins real', (z.e.gp / 1000).toFixed(1) + 'k model', (z.r.gp * 3.6).toFixed(1) + 'k | goods real', (z.es / 1000).toFixed(1) + 'k model', (z.ms / 1000).toFixed(1) + 'k | together real', ((z.e.gp + z.es) / 1000).toFixed(1) + 'k model', ((z.r.gp * 3600 + z.ms) / 1000).toFixed(1) + 'k | actions', z.e.acts.toFixed(0), 'caught', fl.toFixed(0), 'damage', (z.e.dmg || 0).toFixed(0), '| gear', z.gear.map(g => sh(g[0])).join('+'), z.c ? 'with ' + z.a.combos[z.c].name : '')
    out('      ' + z.it.sort((x, y) => y[2] - x[2]).slice(0, 8).map(([j, x, v]) => { let m = 0; for (let n = 0; n < z.r.n; n++) if (z.r.it[n] === j) m += z.r.iq[n] * 3600; return `${sh(j)} ${x >= 10 ? x.toFixed(0) : x.toPrecision(2)} (model ${m >= 10 ? m.toFixed(0) : m.toPrecision(2)}) x${pr[j]}` }).join(', '))
  }
}
