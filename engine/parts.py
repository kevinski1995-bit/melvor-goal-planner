"""Small exchanges out of a solved program of js/flow.js: the best that can be gained when only a few hours of the plan change.
   python3 parts.py <file>     reads one job per line: {"delta": hours, "seed": n, "care": c, "base": file or null, "out": file}
   The plan itself is the starting point: all its own blocks in full, no new ones. Changes are counted in hours: what own blocks lose plus what new blocks take.
   seed > 0: the hours of each block count a bit more or less, by chance, so that every job finds other exchanges. base: a solution whose changes stay."""
import json, os, sys, time, numpy as np, highspy
from scipy.sparse import diags
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from flow import load

def main(f, log=False):
    d, A, c, lo, up, rhs, ph, kd = load(f); t0 = time.time(); K = d['kinds']; x1 = np.fromfile(f + '.x'); act = np.isin(kd, [K['P'], K['D'], K['W'], K['G']]); keep = ~act; keep[np.fromfile(f + '.near', '<i4')] = True; keep[x1 > 1e-9] = True
    js = np.flatnonzero(keep); A = A[:, js].tocsr(); used = np.flatnonzero((np.diff(A.indptr) > 0) & ((rhs > 0) | (A.min(axis=1).toarray().ravel() < 0))); A = A[used]; b0 = rhs[used]; c = c[js]; lo = lo[js]; up = up[js]; kd = kd[js]; own = kd == K['own']; new = act[js] | (kd == K['fight']); side = np.where(own, -1., np.where(new, 1., 0.)); c = c / (1 + d.get('care', 0) * side)
    big = lambda v: np.where(v > 0, np.sqrt(np.maximum(v, 1e-24)), 1.); a = abs(A); r = 1 / big(a.max(axis=1).toarray().ravel()); q = np.ones(len(js))
    for _ in range(3):
        B = diags(r) @ a @ diags(q); r /= big(B.max(axis=1).toarray().ravel()); B = diags(r) @ a @ diags(q); q /= big(B.max(axis=0).toarray().ravel())
    S = (diags(r) @ A @ diags(q)).tocsc(); inf = highspy.kHighsInf; b = b0 * r; m = len(b); n = len(js); M = highspy.Highs(); M.setOptionValue('output_flag', False); M.setOptionValue('threads', 1)
    for i in range(m): M.addRow(float(b[i]), inf, 0, np.array([], dtype=np.int32), np.array([], dtype=float))
    # what fills a row at any price: a thousandth of what is needed in it costs as much as 1000 hours
    act_ = np.maximum(np.abs(b), abs(S) @ np.maximum(np.abs(x1[js]) / q, np.where(own, up / q, 0))); dear = np.minimum(1e10, 3.6e9 / np.maximum(act_, 1e-9))
    hours = c * q / 3600 * side; M.addRow(-inf, 0., 0, np.array([], dtype=np.int32), np.array([], dtype=float))      # the last row: hours that change
    M.addCols(m, dear, np.zeros(m), np.full(m, inf), m, np.arange(m, dtype=np.int32), np.arange(m, dtype=np.int32), np.ones(m))
    S = S.tocsc(); S.sort_indices(); names = [d['rows'][i] for i in used]; us = np.where(up > 1e29, inf, up / q); M.addCols(n, c * q, lo / q, us, S.nnz, S.indptr[:-1].astype(np.int32), S.indices.astype(np.int32), S.data)
    free = np.flatnonzero(side); print('ready', m, n, int(own.sum()), int(new.sum()), '%.1f s' % (time.time() - t0), flush=True); idx = np.arange(m, m + n, dtype=np.int32)
    # the plan as it is must do: what it lacks in some row (a part of a piece, by rounding) is not asked for
    M.changeColsBounds(n, idx, np.where(own, us, lo / q), np.where(own, us, np.where(new, np.maximum(lo / q, 0), us))); M.changeRowBounds(m, -inf, inf); M.run(); v = np.array(M.getSolution().col_value)[:m]
    for i in np.flatnonzero(v > 0): b[i] -= v[i] * (1 + 1e-7) + 1e-12; M.changeRowBounds(int(i), float(b[i]), inf)
    M.clearSolver(); print('open rows', [(names[i], round(float(v[i] / r[i]), 3)) for i in np.flatnonzero(v > 0)[:8]], '%.1f s' % (time.time() - t0), file=sys.stderr, flush=True)
    for line in sys.stdin:
        j = json.loads(line); t1 = time.time(); g = np.random.default_rng(j['seed']); w = np.exp(g.normal(0, 0.6, n)) if j['seed'] else np.ones(n); care = j.get('care', 0.1); x0 = np.fromfile(j['base'])[js] / q if j.get('base') else np.where(own, us, 0.)
        l = np.where(new & (x0 > 0), x0, lo / q); u = np.where(own, np.minimum(us, x0), us); h = hours * w
        for k in free: M.changeCoeff(m, int(m + k), float(h[k]))
        M.changeRowBounds(m, -inf, float(j['delta'] + (h * np.where(side != 0, x0, 0)).sum())); M.changeColsBounds(n, idx, l, u); M.changeColsCost(n, idx, c * q * (1 + care * side)); M.run(); s = M.getSolution(); v = np.array(s.col_value); x = np.zeros(len(keep)); x[js] = v[m:] * q; x.tofile(j['out'])
        print(json.dumps({'value': float((c * v[m:] * q).sum() / 3600), 'miss': float((v[:m] * dear).sum() / 3600), 'rows': [[names[i], float(v[i] / r[i])] for i in np.argsort(-v[:m] * dear)[:5] if v[i] * dear[i] > 36], 'rate': float(s.row_dual[m]), 'status': str(M.getModelStatus()), 's': round(time.time() - t1, 1)}), flush=True)

if __name__ == '__main__': main(sys.argv[1])
