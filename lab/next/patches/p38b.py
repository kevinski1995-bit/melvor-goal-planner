# p38b: estimates of fights: rounder still, and the gear for them is kept whatever the prayers and the upgrades are
import sys
D=sys.argv[1]
def load(n):
    global f,s
    f=f'/tmp/m17/{D}/{n}.js'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
load('core')
rep("lvA = lvA.map((l, n) => l > 97 || this.cs[n] === this.SLAY ? l : this.cs[n] === this.DEF || this.cs[n] === this.HP ? 4 * Math.round(l / 4) : 3 * Math.round(l / 3))","lvA = lvA.map((l, n) => l > 97 ? l : Math.max(1, this.cs[n] === this.SLAY ? l - l % 5 : this.cs[n] === this.DEF || this.cs[n] === this.HP ? 8 * Math.round(l / 8) : 5 * Math.round(l / 5)))")
open(f,'w').write(s)
load('arms')
rep("const T = this.T, lv = lvA.map(l => l < 10 || l > 98 ? l : l - l % 4), at = T.styles[sid].at, ab = ek[0] === '#' ? '' : this.able(lvA, eq), key = `${a.key}|${ek}|${lv.join()}|${ab}|${sid}|${must}|${tank}|${zone}|${fix.join()}|${sp ? sp.id : ''}|${om.id}|${v.name}|${task ? 1 : 0}${real ? 1 : 0}`,","const T = this.T, lv = lvA.map(l => l < 10 || l > 98 ? l : l - l % 4), at = T.styles[sid].at, ab = ek[0] === '#' ? '' : this.able(lvA, eq), key = this.blur > 1 && !real ? `~${a.key}|${ek}|${lv.map(l => l - l % 8).join()}|${ab}|${sid}|${must}|${tank}|${zone}|${fix.join()}|${sp ? sp.id : ''}|${v.lam || 0}|${task ? 1 : 0}` : `${a.key}|${ek}|${lv.join()}|${ab}|${sid}|${must}|${tank}|${zone}|${fix.join()}|${sp ? sp.id : ''}|${om.id}|${v.name}|${task ? 1 : 0}${real ? 1 : 0}`,")
open(f,'w').write(s); print('p38b ok')
