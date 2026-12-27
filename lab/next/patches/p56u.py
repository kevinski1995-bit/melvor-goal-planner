#!/usr/bin/env python3
"""p56u: js55t -> js55u. serves: a step that goes on in a skill whose goal is reached ends with the skill it is really there for. harness for long plans: all the steps for Summoning alone go to the end, tablets for every step of an hour or more (then 20 minutes), one list worked through instead of a new look after each"""
import sys, shutil, os
S, D = '/tmp/m17/js55t', '/tmp/m17/js55u'
if os.path.exists(D): shutil.rmtree(D)
shutil.copytree(S, D)
def r(f, a, b, n=1):
    p = D + '/' + f; t = open(p).read(); c = t.count(a)
    if c != n: sys.exit('%s: %d times %r' % (f, c, a[:90]))
    open(p, 'w').write(t.replace(a, b))
H = "  /* Summoning is best trained by the way: every tablet that is used up in a long step gives experience as well."
r('search.js', H, """  /* What a step is there for. A step that goes on in a skill whose goal is reached (Fisherman with Leprechaun to Thieving 88 where 80 is wanted) is there for the one skill in which it brings experience that the goal still wants: it ends with that (Summoning). The plan plays the
     same; but when that experience comes from somewhere else later on, the step gets shorter by itself */
  serves(p) {
    if (!(p.snap.length > p.genes.length)) return p; const G = this.gXp, no = this.aimed_ ||= new WeakSet()
    for (let k = 0; k < p.genes.length; k++) {
      const x = p.genes[k], u = x.u; if (x.k !== 'do' || x.a === 'AGI' || no.has(x) || p.snap[k + 1][0] - p.snap[k][0] < 60) continue; const s = u[0] === 'xp' ? u[1] : u[0] === 'sec' && !u[1] && u[3] === 'xp' ? u[4] : -1; if (s < 0) continue; no.add(x)
      const A = p.snap[k][1].xp, B = p.snap[k + 1][1].xp, top = G[s]; if (!(top > 0) || !(B[s] > top + 1)) continue; let z = -1; for (let i = 0; i < this.nS; i++) if (i !== s && i !== this.HP && B[i] > A[i] + 1 && G[i] > B[i] + 1 && (z < 0 || i === this.SUM || z !== this.SUM && B[i] - A[i] > B[z] - A[z])) z = i; if (z < 0) continue
      const y = { ...x, u: ['xp', z, B[z]] }, l = A[s] < top - 1 ? [{ ...x, u: ['xp', s, top + 1e-3] }, y] : [y], q = this.clone(p); q.genes.splice(k, 1, ...l); let ok = false; try { this.simulate(q, k, p.T + 6); ok = q.T <= p.T + 5 } catch (e) { if (!(e instanceof Short)) throw e } if (ok) { p = q; no.add(y); k += l.length - 1 }
    } return p
  }
""" + H)
r('search.js', "if (SM < 0 || !(spent(p) > Math.max(600, 0.004 * p.T))) return p\n    this.leash = 0; try {\n",
  "if (SM < 0) return p; const long = p.T > 360000 && p.genes.length > 150, some = q => spent(q) > Math.max(600, long ? Math.min(0.004 * q.T, 1800) : 0.004 * q.T); if (long) { p = this.serves(p); tries *= 10 } if (!some(p)) return p\n    this.leash = 0; try {\n")
r('search.js', "const q = this.clone(p); q.genes.push(...q.genes.splice(k, 1)); if (this.repair(q, p.T * 1.12, k, 60))",
  "const q = this.clone(p), f = p.genes.findIndex((x, n) => mine(x) && dur(p, n) > 600), l = long ? q.genes.filter((x, n) => n !== k && mine(x) && dur(p, n) > 600) : []; q.genes.push(...q.genes.splice(k, 1)); q.genes = q.genes.filter(x => !l.includes(x)); if (this.repair(q, p.T * 1.12, l.length ? Math.min(f, k) : k, l.length ? 300 : 60))")
r('search.js', "const wear = p => { for (let n = 0; n < tries && Date.now() < end && spent(p) > Math.max(600, 0.004 * p.T); n++) {\n        let b = null; p.genes.forEach((x, k) => {",
  "const wear = p => { let least = Math.max(900, Math.min(0.01 * p.T, 3600)); for (let n = 0; n < tries && Date.now() < end && some(p); n++) {\n        let b = null, L = []; p.genes.forEach((x, k) => {")
r('search.js', "mine(x) || dur(p, k) < Math.max(900, 0.01 * p.T)) return;", "mine(x) || dur(p, k) < least) return;")
r('search.js', "for (const [t, c] of l) if (c !== (x.c || 0) && t0 - t > Math.max(60, b ? b[0] : 0) && !M.has(c)) b = [t0 - t, k, c]\n        })\n        if (!b) break; const [, k, c] = b, x = p.genes[k], M = no.get(x); M.add(c); let won = null;",
  "let w = null; for (const [t, c] of l) if (c !== (x.c || 0) && t0 - t > Math.max(60, w ? w[0] : 0) && !M.has(c)) w = [t0 - t, x, c]; if (w) L.push(w)\n        })\n        L.sort((a, b) => b[0] - a[0]); if (!L.length) { if (!long || least <= 1200) break; least = 1200; continue } for (const [, x, c] of long ? L : L.slice(0, 1)) { if (Date.now() > end || !some(p)) break; const k = p.genes.indexOf(x); if (k < 0) continue; n++; if (long) this.look(p, k); const M = no.get(x); M.add(c); let won = null;")
r('search.js', "this.score(q) < this.score(won || p) - 1e-6) won = q } if (won) p = won\n      } return p }", "this.score(q) < this.score(won || p) - 1e-6) won = q } if (won) p = won } if (!long) n--\n      } return p }")
r('search.js', "        let b = null, L = [];", "        const L = [];")
print('js55u ok')
