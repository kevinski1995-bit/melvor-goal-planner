import json,sys,numpy as np
from scipy.sparse import csr_matrix,diags
import highspy,time
f='/tmp/lp/p'; d=json.load(open(f+'.json')); b=open(f+'.bin','rb').read(); n=len(b)//16; I=np.frombuffer(b[:4*n],'<i4'); J=np.frombuffer(b[4*n:8*n],'<i4'); V=np.frombuffer(b[8*n:],'<f8')
T=json.load(open('/home/user/gpd/js/tables.json')); sk={a['key']:T['skills'][a['skill']][8:] for a in T['acts']}; cb={a['key']:a.get('combos') for a in T['acts']}
A0=csr_matrix((V,(I,J)),shape=(d['m'],d['n'])); lo0=np.array(d['lo']); c0=np.array(d['t'],float)
def run(ok,A0=A0,lo0=lo0):
    c=np.where(ok,c0,c0); A=A0.tocsc()[:,ok]; c=c0[ok]; r=1/np.maximum(1e-12,abs(A.tocsr()).max(axis=1).toarray().ravel()); A=diags(r)@A; lo=lo0*r; q=1/np.maximum(1e-12,abs(A).max(axis=0).toarray().ravel()); A=(A@diags(q)).tocsc()
    h=highspy.Highs(); h.setOptionValue('output_flag',False); m=highspy.HighsLp(); m.num_col_=A.shape[1]; m.num_row_=A.shape[0]; m.col_cost_=c*q; m.col_lower_=np.zeros(A.shape[1]); m.col_upper_=np.full(A.shape[1],highspy.kHighsInf); m.row_lower_=lo; m.row_upper_=np.full(A.shape[0],highspy.kHighsInf); m.a_matrix_.format_=highspy.MatrixFormat.kColwise; m.a_matrix_.start_=A.indptr; m.a_matrix_.index_=A.indices; m.a_matrix_.value_=A.data
    h.passModel(m); h.run(); return h.getInfo().objective_function_value/3600
nm=[x.split('|') for x in d['names']]; v0=np.array([len(x)<3 or x[0] not in 'DPW' or x[2]=='0' for x in nm]); allc=np.ones(d['n'],bool)
print('all',run(allc),'no variants',run(v0))
for s in ['Fletching','Crafting','Firemaking','Herblore','Smithing','Runecrafting','Cooking','Fishing','Mining']:
    k=np.array([x[0] in 'DPW' and sk.get(x[1])==s for x in nm]); print(s,'only without variants %.0f'%run(v0|~k))
x=np.load(f+'.x.npy'); use={}
for j in np.flatnonzero(x*c0>60):
    if nm[j][0] in 'DPW' and cb.get(nm[j][1]): z=(sk[nm[j][1]],cb[nm[j][1]][int(nm[j][2])]['name'].replace('melvorF:','').replace('melvorD:','')); use[z]=use.get(z,0)+x[j]*c0[j]/3600
for z,v in sorted(use.items(),key=lambda z:-z[1])[:45]: print('%6.1f h %s'%(v,z))
