/* PRE= for firstly.js: logs when a stored plan for several goals cannot be fitted and is dropped ([MIX]), and every repair that fails for another reason than the time limit ([REP]) */
module.exports = s => {
  const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(n + 'x ' + a.slice(0, 80)); s = s.replace(a, () => b) }
  rep('const mixture = (goals, farm) => {', `const REP_ = GoalSearch.prototype.repair; let NR_ = 0; GoalSearch.prototype.repair = function (p, ...l) { const n0 = p.genes.length, t0 = Date.now(), r = REP_.call(this, p, ...l), w = p.why; if (!r && n0 > 40 && w && w.kind !== 'late' && NR_++ < 40) console.log('[REP] false', JSON.stringify(w).slice(0, 200), 'steps', n0, '->', p.genes.length, 'limit', String(l[0]).slice(0, 12), 'left', this.until ? this.until - Date.now() : 0, 'ms', Date.now() - t0, w.k !== undefined && p.genes[w.k] ? JSON.stringify(C.to(p.genes[w.k])).slice(0, 200) : ''); return r };
const mixture = (goals, farm) => {`)
  rep("if (p) polish(p, n || p.genes.length / 200, rest) }", "if (Array.isArray(g)) console.log('[MIX]', p ? 'fitted ' + (p.T / 3600).toFixed(2) + ' h ' : 'DROPPED', g.length, 'steps', p ? p.genes.length : ''); if (p) polish(p, n || p.genes.length / 200, rest) }")
  rep("half = !!best } }", "half = !!best; console.log('[MIX]', best ? 'fitted ' + (best.T / 3600).toFixed(2) + ' h ' : 'DROPPED', begun.length, 'steps', best ? best.genes.length : '') } }")
  rep("if (p && P.score(p) < 1.02 * P.score(best)) { const q = P.plan(P.clean(p));", "console.log('[MIX] also', p ? 'fitted ' + (p.T / 3600).toFixed(2) + ' h ' : 'DROPPED', g.length, 'steps', p ? p.genes.length : ''); if (p && P.score(p) < 1.02 * P.score(best)) { const q = P.plan(P.clean(p));")
  return s
}
