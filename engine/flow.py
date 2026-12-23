"""Solves the program of js/flow.js: starts with a few columns and adds those that the prices ask for.   python3 flow.py <file> [seconds]     LPTHREADS = cores"""
import json, os, sys, time, numpy as np, highspy
from scipy.sparse import csc_matrix, diags

THREADS = int(os.environ.get('LPTHREADS', '1'))

def load(f):
    d = json.load(open(f + '.json')); b = open(f + '.bin', 'rb').read(); n, m, z = d['n'], d['m'], d['nnz']; o = 0; r = []
    for t, k in (('<i4', z), ('<i4', z), ('<f8', z), ('<f8', n), ('<f8', n), ('<f8', n), ('<f8', m), ('<i4', n), ('<i4', n)):
        s = k * int(t[2]); r.append(np.frombuffer(b[o:o + s], t)); o += s
    I, J, V, c, lo, up, rhs, ph, kd = r; d['v0'] = np.frombuffer(b[o:o + 4 * d.get('first', 0)], '<i4'); return d, csc_matrix((V, (I, J)), shape=(m, n)), c, lo, up, rhs, ph, kd

def solve(f, secs=600, log=True):
    d, A, c, lo, up, rhs, ph, kd = load(f); t0 = time.time(); K = d['kinds']
    # rows and columns to about the same size
    big = lambda v: np.where(v > 0, np.sqrt(np.maximum(v, 1e-24)), 1.)      # empty rows stay as they are
    a = abs(A); r = 1 / big(a.max(axis=1).toarray().ravel()); q = np.ones(A.shape[1])
    for _ in range(3):
        B = diags(r) @ a @ diags(q); r /= big(B.max(axis=1).toarray().ravel()); B = diags(r) @ a @ diags(q); q /= big(B.max(axis=0).toarray().ravel())
    S = (diags(r) @ A @ diags(q)).tocsc(); cs = c * q; ls = lo / q; us = np.where(up > 1e29, highspy.kHighsInf, up / q); b = rhs * r
    act = np.isin(kd, [K['P'], K['D'], K['W'], K['G']]); first = ~act; vi = d['v0']
    # start: everything without a variant (they come first of their action), then by price
    st = np.flatnonzero(first); base = np.flatnonzero(act); M = highspy.Highs(); M.setOptionValue('output_flag', False); M.setOptionValue('threads', THREADS)
    dem = highspy.kHighsInf; n0 = len(rhs)
    for i in range(n0): M.addRow(float(b[i]), dem, 0, np.array([], dtype=np.int32), np.array([], dtype=float))
    # a very dear way to fill every row keeps the program solvable: a thousandth of what the plan moves in it costs as much as 1000 hours
    own = kd == K['own']; big_ = np.maximum(np.abs(b), abs(S) @ np.where(own, np.where(up > 1e29, 0, up / q), 0)); dear = np.where(big_ > 1e-9, np.clip(3.6e9 / np.maximum(big_, 1e-9), 1e5, 1e10), 1e7)
    for i in range(n0): M.addCol(float(dear[i]), 0., dem, 1, np.array([i], dtype=np.int32), np.array([1.]))
    ids = [-1] * n0; inn = np.zeros(A.shape[1], bool)
    def add(js):
        js = np.asarray(js); s = S[:, js]; M.addCols(len(js), cs[js], ls[js], us[js], s.nnz, s.indptr[:-1].astype(np.int32), s.indices.astype(np.int32), s.data); ids.extend(js.tolist()); inn[js] = True
    add(st); add(np.union1d(vi, base[::97]))
    
    if M.setOptionValue('solver', 'hipo') != highspy.HighsStatus.kOk: M.setOptionValue('solver', 'ipm')      # hipo needs the package highspy-extras, about twice as fast
    M.setOptionValue('run_crossover', 'off'); it = 0; val = 0
    while True:
        M.run(); s = M.getSolution(); y = np.array(s.row_dual); val = M.getInfo().objective_function_value; rc = cs - S.T @ y; rc[inn] = 0; bad = np.flatnonzero(rc < -1e-6 * np.maximum(cs, 1e-3)); it += 1
        if log: print(it, 'value %.1f h' % (val / 3600), 'columns', len(ids) - n0, 'missing', len(bad), '%.0f s' % (time.time() - t0), flush=True)
        if not len(bad) or time.time() - t0 > secs: break
        k = np.argsort(rc[bad])[:6000]; add(bad[k])
    M.setOptionValue('run_crossover', 'on'); M.run(); s = M.getSolution(); x = np.zeros(A.shape[1]); v = np.array(s.col_value); sl = v[:n0].sum(); x[np.array(ids[n0:])] = v[n0:]; x *= q; y = np.array(s.row_dual) * r; rc = cs - S.T @ np.array(s.row_dual); near = np.flatnonzero(act & (rc < 0.02 * cs))
    print(str(M.getModelStatus()), 'value %.1f h' % (M.getInfo().objective_function_value / 3600), 'not covered %.3g' % sl, 'blocks', int(((x * c) > 1).sum()), '%.0f s' % (time.time() - t0)); return d, x, y, c, ph, kd, v[:n0], near

if __name__ == '__main__':
    f = sys.argv[1]; d, x, y, c, ph, kd, sl, near = solve(f, float(sys.argv[2]) if len(sys.argv) > 2 else 600); x.tofile(f + '.x'); y.tofile(f + '.y'); near.astype('<i4').tofile(f + '.near'); n = {v: k for k, v in d['kinds'].items()}
    for i in np.flatnonzero(sl > 1e-6)[:40]: print('  missing', d['rows'][i], sl[i])
    for p in range(d['K']): print(p, '%.0f h' % ((x * c)[ph == p].sum() / 3600), {n[k]: round((x * c)[(ph == p) & (kd == k)].sum() / 3600, 1) for k in np.unique(kd) if (x * c)[(ph == p) & (kd == k)].sum() > 360})
