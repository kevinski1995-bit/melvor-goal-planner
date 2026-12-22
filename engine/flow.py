"""Solves the program of js/flow.js: starts with a few columns and adds those that the prices ask for.   python3 flow.py <file> [seconds]"""
import json, sys, time, numpy as np, highspy
from scipy.sparse import csc_matrix, diags

def load(f):
    d = json.load(open(f + '.json')); b = open(f + '.bin', 'rb').read(); n, m, z = d['n'], d['m'], d['nnz']; o = 0; r = []
    for t, k in (('<i4', z), ('<i4', z), ('<f8', z), ('<f8', n), ('<f8', n), ('<f8', n), ('<f8', m), ('<i4', n), ('<i4', n)):
        s = k * int(t[2]); r.append(np.frombuffer(b[o:o + s], t)); o += s
    I, J, V, c, lo, up, rhs, ph, kd = r; return d, csc_matrix((V, (I, J)), shape=(m, n)), c, lo, up, rhs, ph, kd

def solve(f, secs=600, log=True):
    d, A, c, lo, up, rhs, ph, kd = load(f); t0 = time.time(); K = d['kinds']
    # rows and columns to about the same size
    a = abs(A); r = 1 / np.maximum(1e-12, np.sqrt(a.max(axis=1).toarray().ravel())); q = np.ones(A.shape[1])
    for _ in range(3):
        B = diags(r) @ a @ diags(q); r /= np.maximum(1e-12, np.sqrt(B.max(axis=1).toarray().ravel())); B = diags(r) @ a @ diags(q); q /= np.maximum(1e-12, np.sqrt(B.max(axis=0).toarray().ravel()))
    S = (diags(r) @ A @ diags(q)).tocsc(); cs = c * q; ls = lo / q; us = np.where(up > 1e29, highspy.kHighsInf, up / q); b = rhs * r
    act = np.isin(kd, [K['P'], K['D'], K['W'], K['G']]); first = ~act; vi = np.array(d.get('v0', [])) if 'v0' in d else None
    # start: everything without a variant (they come first of their action), then by price
    st = np.flatnonzero(first); base = np.flatnonzero(act); M = highspy.Highs(); M.setOptionValue('output_flag', False); M.setOptionValue('threads', 1)
    dem = highspy.kHighsInf; n0 = len(rhs)
    for i in range(n0): M.addRow(float(b[i]), dem, 0, np.array([], dtype=np.int32), np.array([], dtype=float))
    # a very dear way to fill every row keeps the program solvable
    for i in range(n0): M.addCol(1e7, 0., dem, 1, np.array([i], dtype=np.int32), np.array([1.]))
    ids = [-1] * n0; inn = np.zeros(A.shape[1], bool)
    def add(js):
        js = np.asarray(js); s = S[:, js]; M.addCols(len(js), cs[js], ls[js], us[js], s.nnz, s.indptr[:-1].astype(np.int32), s.indices.astype(np.int32), s.data); ids.extend(js.tolist()); inn[js] = True
    add(st); add(base[np.asarray(d['base'])[base]] if 'base' in d else base[::97])
    M.setOptionValue('solver', 'ipm'); M.setOptionValue('run_crossover', 'off'); it = 0; val = 0
    while True:
        M.run(); s = M.getSolution(); y = np.array(s.row_dual); val = M.getInfo().objective_function_value; rc = cs - S.T @ y; rc[inn] = 0; bad = np.flatnonzero(rc < -1e-6 * np.maximum(cs, 1e-3)); it += 1
        if log: print(it, 'value %.1f h' % (val / 3600), 'columns', len(ids) - n0, 'missing', len(bad), '%.0f s' % (time.time() - t0), flush=True)
        if not len(bad) or time.time() - t0 > secs: break
        k = np.argsort(rc[bad])[:6000]; add(bad[k])
    M.setOptionValue('run_crossover', 'on'); M.run(); s = M.getSolution(); x = np.zeros(A.shape[1]); v = np.array(s.col_value); sl = v[:n0].sum(); x[np.array(ids[n0:])] = v[n0:]; x *= q; y = np.array(s.row_dual) * r
    print(str(M.getModelStatus()), 'value %.1f h' % (M.getInfo().objective_function_value / 3600), 'not covered %.3g' % sl, 'blocks', int(((x * c) > 1).sum()), '%.0f s' % (time.time() - t0)); return d, x, y, c, ph, kd, v[:n0]

if __name__ == '__main__':
    f = sys.argv[1]; d, x, y, c, ph, kd, sl = solve(f, float(sys.argv[2]) if len(sys.argv) > 2 else 600); np.save(f + '.x.npy', x); np.save(f + '.y.npy', y); x.tofile(f + '.x'); y.tofile(f + '.y'); n = {v: k for k, v in d['kinds'].items()}
    for i in np.flatnonzero(sl > 1e-6)[:40]: print('  missing', d['rows'][i], sl[i])
    for p in range(d['K']): print(p, '%.0f h' % ((x * c)[ph == p].sum() / 3600), {n[k]: round((x * c)[(ph == p) & (kd == k)].sum() / 3600, 1) for k in np.unique(kd) if (x * c)[(ph == p) & (kd == k)].sum() > 360})
