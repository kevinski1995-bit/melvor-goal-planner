import json,sys,numpy as np,time
from scipy.sparse import csr_matrix,diags
import highspy
f=sys.argv[1] if len(sys.argv)>1 else '/tmp/lp/p'; d=json.load(open(f+'.json')); b=open(f+'.bin','rb').read(); n=len(b)//16; I=np.frombuffer(b[:4*n],'<i4'); J=np.frombuffer(b[4*n:8*n],'<i4'); V=np.frombuffer(b[8*n:],'<f8')
A=csr_matrix((V,(I,J)),shape=(d['m'],d['n'])); lo=np.array(d['lo']); c=np.array(d['t'],float)
r=1/np.maximum(1e-12,abs(A).max(axis=1).toarray().ravel()); A=diags(r)@A; lo=lo*r; q=1/np.maximum(1e-12,abs(A).max(axis=0).toarray().ravel()); A=(A@diags(q)).tocsc(); cs=c*q
h=highspy.Highs(); h.setOptionValue('output_flag',False); m=highspy.HighsLp(); m.num_col_=A.shape[1]; m.num_row_=A.shape[0]; m.col_cost_=cs; m.col_lower_=np.zeros(A.shape[1]); m.col_upper_=np.full(A.shape[1],highspy.kHighsInf); m.row_lower_=lo; m.row_upper_=np.full(A.shape[0],highspy.kHighsInf); m.a_matrix_.format_=highspy.MatrixFormat.kColwise; m.a_matrix_.start_=A.indptr; m.a_matrix_.index_=A.indices; m.a_matrix_.value_=A.data
h.passModel(m); t=time.time(); h.setOptionValue('solver',sys.argv[2] if len(sys.argv)>2 else 'choose'); h.setOptionValue('time_limit',100.); h.run(); s=h.getSolution(); x=np.array(s.col_value)*q; y=np.array(s.row_dual)*r
print(h.getModelStatus(),'%.0f h'%(h.getInfo().objective_function_value/3600),'%.0f s'%(time.time()-t))
np.save(f+'.x.npy',x); np.save(f+'.y.npy',y)
by={}
for j in np.flatnonzero(x*c>1):
    k=d['names'][j].split('|'); by[k[0]]=by.get(k[0],0)+x[j]*c[j]/3600
print({k:round(v) for k,v in by.items()})
