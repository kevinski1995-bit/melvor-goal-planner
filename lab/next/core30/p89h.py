#!/usr/bin/env python3
"""p89h.py <js folder> (on top of p89f.py): Denkfehler 128: a fight for Hitpoints, Slayer or Prayer experience gives it in any style and with any kind of attack, but it stayed with the style it was made with: rival and campaign looked only at
the monsters of that style, posture only at fights for things and money. Now all melee styles (kindred) and the other kinds of attack (posture) are looked at for these three, too"""
import sys
p=sys.argv[1]+'/search.js'; s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
sub("chant = sk === this.PRAY ? c : 0, nk","chant = sk === this.PRAY ? c : 0, any = this.anyhow(sk), nk")
sub("for (const y of chant ? this.kindred(style) : this.foes(style)) { const b = this.act(y); if (b.event) continue; const r = f(b, chant, HERE), m","for (const y of any ? this.kindred(style) : this.foes(style)) { const b = this.act(y); if (b.event) continue; const r = f(b, chant, HERE), m")
sub("if (++seen > (chant ? 24 : 12)) break;","if (++seen > (any ? 24 : 12)) break;")
sub("chant = o.sk === this.PRAY ? o.own[1] : 0, nk","chant = o.sk === this.PRAY ? o.own[1] : 0, any = this.anyhow(o.sk), nk")
sub("for (const y of chant ? this.kindred(style) : this.foes(style)) { const b = this.act(y); if (b.event) continue; const r = this.bouted(o.st, b, lv, o.eq, ek, HERE, chant, 2)","for (const y of any ? this.kindred(style) : this.foes(style)) { const b = this.act(y); if (b.event) continue; const r = this.bouted(o.st, b, lv, o.eq, ek, HERE, chant, 2)")
sub("  /* the same for all melee styles when it is one of them (Prayer is trained with any) */","  /* skills that every style and every kind of attack trains */\n  anyhow(s) { return s === this.HP || s === this.PRAY || s === this.SLAY }\n  /* the same for all melee styles when it is one of them */")
sub("if (!(t > Math.max(60, 1e-3 * p.T)) || !this.forloot(x)) return o\n","if (!(t > Math.max(60, 1e-3 * p.T))) return o; const w = x.k === 'do' && x.a !== 'AGI' && this.styleof(x) >= 0 ? this.aim(x.u) : NONE, free = w[0] === 'xp' && this.anyhow(w[1]) && !this.act(x.a).event; if (!free && !this.forloot(x)) return o      // (experience that any fight gives)\n")
sub("l = at === kind ? [c] : this.pairs(st, at).map(v => this.vary(this.vars[v], { lam: this.vars[c].lam })); let m = null;","l = at === kind ? [c] : [...this.pairs(st, at).map(v => this.vary(this.vars[v], { lam: this.vars[c].lam })), ...free && w[1] === this.PRAY ? this.hymns(st, b, c) : []]; let m = null;")
open(p,'w').write(s); print('p89h ok')
