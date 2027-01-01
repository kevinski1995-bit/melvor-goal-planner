#!/usr/bin/env python3
"""p88g (Denkfehler 102): an outfit the short form likes better and the fight itself loses by a blow that is only a little too hard was given up as soon as any other weapon survived: in the Earth God Dungeon the Warberd (twice as fast) lost by 17 % in the armour the short form had chosen, a Rune Sword with a Mirror Shield survived, and that was worn. Three things: (0) the short form took the greatest hit of every monster of a dungeon, also of one that has only special attacks (Aeris), and counted the damage reduction of all of them as against the main one (melee against magic only three quarters of it count, against ranged five quarters). (1) It did not know that a stunned player is hit 30 % harder, which goes by the own speed: with a stun of one turn and a monster that strikes every 2.9 s, an attack interval of 3.0 s is still stunned, one of 2.9 s (Sand Treaders, a one-handed sword) is not. Every monster now has the longest interval with which none of its blows meets a stunned player (`stunfree`), and the short form counts its blows harder above that. (2) The fight has said how much too hard the blow is, so the same weapon is dressed again with as much less of it, up to three times, before another one is taken."""
import sys
J = sys.argv[1]; p = J + '/arms.js'; s = open(p).read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:100]); s = s.replace(a, b)
sub("        } return { v: v0, W, P, pas, tot }\n", "        } return { v: v0, W, P, pas, tot, redo }\n")
sub("const saved = q => {", "const saved = (q, least = false) => {"); sub("return q; let top = null\n        for (const m of [1, 3, 0.4, 300])", "return q; let top = null, low = null\n        for (const m of [1, 3, 0.4, 300])")
sub("this.tell(y.tot, K); if (LOST > 0) continue; const z = climb(lock, null, [q.W], y) || y;", "this.tell(y.tot, K); if (LOST > 0) { low = y; continue } const z = climb(lock, null, [q.W], y) || y;")
sub(" return top || q\n      }\n", " return top || least && low || q\n      }, redo = q => saved(climb(lock, null, [q.W], q), true)      // least: none survives, then the one that is hit least hard\n")
sub("r = real(q, lv, K); if (r > top) { top = r; z = q; won = o } if (r < -1e8 && this.brink < low) { low = this.brink; cur = o } return r };",
    "r = real(q, lv, K); o.over = r < -1e8 ? this.brink : 0; if (r > top) { top = r; z = q; won = o } if (r < -1e8 && this.brink < low) { low = this.brink; cur = o } return r };")
sub("near.forEach(ask); z ||= made(best)\n",
    "near.forEach(ask)\n"
    "      if (!end && K.tank < 4) { const thin = K.thin; for (const o of near.filter(o => o.over > 1 && o.over < OVER && o.redo && (top < -1e8 || o.v > won.v + 0.05)).sort((x, y) => y.v - x.v).slice(0, 2)) { let q = o; for (let n = 0; n < 3 && q.over > 1 && q.over < OVER; n++) { this.tell(q.tot, K); K.thin = thin * BLOW / q.over; const y = q.redo(q); K.thin = thin; if (!y || y.tot.every((x, i) => x === q.tot[i])) break; q = y; ask(q) } } }      // lost by a blow that is a little too hard, with what the short form likes better than the winner: the fight has said how much too hard, so the same weapon again with as much less of it\n"
    "      z ||= made(best)\n")
sub("const NEARLY = 1.2, BRINK = 1.4 ", "const NEARLY = 1.2, BRINK = 1.4, OVER = 1.6 ")
sub("const b = (z[0] * mmh + z[1] + z[2] * top) * (K.deal ? 1 - K.deal : 1 - red); if (b > big) big = b }", "const b = (z[0] * mmh + z[1] + z[2] * top) * (K.deal ? 1 - K.deal : z[5] === K.rt ? 1 - red : 1 - Math.max(0, Math.min(95, f[DR] * z[5])) / 100) * (z[3] && iv > z[3] ? z[4] : 1); if (b > big) big = b }")
sub("    K.big = [[1, 0, 0]]; for (const x of all) { const k = x.off[1] / Math.max(1, K.mmh); if (k > 1) K.big.push([k, 0, 0]); if (x.special && !x.frost && x.sp) for (const y of x.sp) { const [n, f, h] = load(y); if (n || f || h) K.big.push([n * k * 1.0, f, h]) } } return K\n",
    "    K.big = (a.worst ||= {})[at] ||= this.worst_(all, at, Math.max(1, K.mmh)); return K\n"
    "  },\n"
    "  /* The hardest blows of all monsters of a fight: [share of the greatest hit of the main one, fixed, share of the player's hitpoints, interval up to which no stunned player is hit, how much harder a stunned one is hit, how much of the damage reduction counts against this kind of attack]. The usual attack only where it makes one; what another one is at least as bad as in everything is left out */\n"
    "  worst_(all, at, mmh) {\n"
    "    const l = []; for (const x of all) { const k = x.off[1] / mmh, [c, w] = this.stunfree(x) || [0, 1], r = this.T.red[at][x.off[3]], sp = x.special && !x.frost && x.sp ? x.sp : null; if (!sp || sp.reduce((t, y) => t + y.p, 0) < 0.999) l.push([k, 0, 0, c, w, r]); if (sp) for (const y of sp) { let n = 0, f = 0, h = 0; for (const [d, q] of y.dmg) if (d === 'Normal') n += q / 100; else if (d === 'AFixed') f += q * NUM; else if (d === 'ACurrentHP' || d === 'AMaxHP') f += q / 100 * x.hp; else if (d === 'TCurrentHP' || d === 'TMaxHP') h += q / 100; if (n || f || h) l.push([n * k, f, h, c, w, r]) } }\n"
    "    const worse = (a, b) => a[0] >= b[0] && a[1] >= b[1] && a[2] >= b[2] && a[5] <= b[5] && (b[3] ? a[3] && a[3] <= b[3] && a[4] >= b[4] : true); return l.filter((b, n) => !l.some((a, i) => i !== n && worse(a, b) && (!worse(b, a) || i < n)))\n")
open(p, 'w').write(s)
p = J + '/core.js'; s = open(p).read()
sub("  dazed(more, q, own, miv, turns, im, n) {\n",
    "  stunfree(m) {      // [longest attack interval of the player in s with which no blow of this monster meets a stunned one, how much harder a stunned one is hit], null = it stuns nobody (as in duel, with all its effects at work)\n"
    "    if (m.stunfree !== undefined) return m.stunfree; let q = 0, n = 0, h = 0, slow = 0, quick = 1; if (m.special && !m.frost && m.sp) for (const x of m.sp) for (const [k, ch, sz, tn] of x.fx) if (k === 'stun') { const w = draws(x, tn) * ch; q += w; n += w * tn; h += w * sz } else if (k === 'slow') slow = Math.max(slow, sz / 100); else if (k === 'frost') slow = Math.max(slow, 0.1); else if (k === 'haste') quick += active(x, tn) * sz / 100\n"
    "    return m.stunfree = q > 0 ? [(Math.floor(Math.max(5, Math.round(m.off[2] * quick / 50)) / Math.max(1, Math.round(n / q))) + 0.5) * 0.05 / (1 + slow), 1 + h / q / 100] : null\n"
    "  }\n"
    "  dazed(more, q, own, miv, turns, im, n) {\n")
open(p, 'w').write(s); print('p88g ok')
