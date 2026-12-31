"""p83q (on js83s + p83p): several pieces of the same equipment take no slot more than one. The mod sells the others as soon as a slot is missing (rule of kko: duplicates may go), but the plan counted a slot for every kind with more than one piece: it was right only as long as a purchase
had sold them. After a step of "all 80" ten kinds stood in the bank twice or more, and the plan bought four slots for 16.5 million GP (7 h). What a later block uses up (to upgrade them) keeps its slot, and so does a block that makes a heap of them"""
import sys
D=sys.argv[1].rstrip('/')+'/'; p=D+'planner.js'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("last = this.usedAt_.fill(-1), out = new Float64Array(N); for (let k = 0; k < N; k++) for (const i of U[k]) last[i] = k; for (const [i] of this.goal.items) last[i] = N + 1\n",
    "last = this.usedAt_.fill(-1), out = new Float64Array(N), D = (this.twice_ ||= new Int32Array(this.nI)).fill(-1); for (let k = 0; k < N; k++) { const x = pl.snap[k][1].items, y = pl.snap[k + 1][1].items; for (const i of U[k]) { last[i] = k; if (this.place[i] >= 0 && y[i] < x[i] - 1e-9) D[i] = k } } for (const [i, q] of this.goal.items) { last[i] = N + 1; if (q > 1) D[i] = N + 1 }      // (D: the last block that uses up pieces of a sort of equipment)\n")
rep("if (s >= 0 && (h <= 1 + 1e-6 || this.stack[i])) { const d = Math.min(q, this.holds[s] * (s === this.meals ? 1 : sets) - W[s]); if (d > 0) { W[s] += d; n -= d } }\n    } return n",
    "if (s >= 0 && (h <= 1 + 1e-6 || this.stack[i] || D[i] < k && !(y[i] > x[i] + 3))) { const d = Math.min(q, this.holds[s] * (s === this.meals ? 1 : sets) - W[s]); if (d > 0) { W[s] += d; n -= d } }      // (more than one piece: the others go when a slot is missing)\n    } return n")
rep("sets = 1 + more + this.more.reduce((t, g) => t + a.own[g], 0); let n = 0\n    for (let z = 0; z < A.length; z++) {\n      const i = A[z], h = x[i] > y[i]",
    "sets = 1 + more + this.more.reduce((t, g) => t + a.own[g], 0), D = this.twice_; let n = 0\n    for (let z = 0; z < A.length; z++) {\n      const i = A[z], h = x[i] > y[i]")
rep("W = this.worn_.fill(0), sets = 1 + this.more.reduce((t, g) => t + a.own[g], 0); let n = 0\n",
    "W = this.worn_.fill(0), sets = 1 + this.more.reduce((t, g) => t + a.own[g], 0), D = this.twice_; let n = 0\n")
rep("if (s >= 0 && (h <= 1 + 1e-6 || this.stack[i])) { const d = Math.min(q, this.holds[s] * (s === this.meals ? 1 : sets) - W[s]); if (d > 0) { W[s] += d; n -= d } }\n      } for (const i of more)",
    "if (s >= 0 && (h <= 1 + 1e-6 || this.stack[i] || D[i] < k)) { const d = Math.min(q, this.holds[s] * (s === this.meals ? 1 : sets) - W[s]); if (d > 0) { W[s] += d; n -= d } }\n      } for (const i of more)")
open(p,'w').write(s); print('ok planner')
p=D+'core.js'; s=open(p).read(); rep("this.bulk_ = this.home_","this.bulk_ = this.twice_ = this.home_"); open(p,'w').write(s); print('ok core')
