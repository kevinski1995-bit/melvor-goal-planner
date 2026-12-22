/* Native core of the LP bound: acquisition times (compute_tau) and constraint matrix assembly.
   Columns arrive in blocks (one per action and relaxation variant) that are registered once and
   then referenced by id, so a solve only touches flat arrays. Mirrors bound3.compute_tau/solve
   for nodes without owned/banned boosts and goals without mastery/pool targets. */
#include <stdlib.h>
#include <string.h>
#include <math.h>
#ifdef _WIN32
#define API __declspec(dllexport)
#else
#define API
#endif
enum { ACT=0, FARM=1, PASSIVE=2 };
enum { K_XP=0, K_ITEM=1, K_OTHER=2 };
typedef struct { int n,np,nr; int *kind,*slot,*cat,*pp,*pk,*rp,*ra; double *aps,*gp,*len,*pv; } Block;
static Block *B; static int nB,capB;
static void *dup(const void *p,size_t n){ void *q=malloc(n?n:1); memcpy(q,p,n); return q; }
API int add_block(int n,const int*kind,const int*slot,const int*cat,const double*aps,const double*gp,const double*len,
                  const int*pp,const int*pk,const double*pv,const int*rp,const int*ra){
    if(nB==capB){ capB=capB?2*capB:1024; B=realloc(B,capB*sizeof(Block)); }
    Block *b=&B[nB]; b->n=n; b->np=pp[n]; b->nr=rp[n];
#define D(f,m,t) b->f=dup(f,(size_t)(m)*sizeof(t))
    D(kind,n,int); D(slot,n,int); D(cat,n,int); D(aps,n,double); D(gp,n,double); D(len,n,double);
    D(pp,n+1,int); D(pk,b->np,int); D(pv,b->np,double); D(rp,n+1,int); D(ra,b->nr,int);
    return nB++;
}
API void clear_blocks(void){
    for(int i=0;i<nB;i++){ Block*b=&B[i]; free(b->kind);free(b->slot);free(b->cat);free(b->aps);free(b->gp);free(b->len);
        free(b->pp);free(b->pk);free(b->pv);free(b->rp);free(b->ra); }
    nB=0;
}
/* problem data for one solve */
typedef struct {
    int nkey,natom; const int *ktype;            /* per key */
    const int *akey; const double *aamt;         /* atoms sorted by (key, amount) */
    const int *kap;                              /* key -> atom range (nkey+1) */
    const double *cur;                           /* current value per key */
    int nopt; const int *kop;                    /* key -> range of alternative sources (shop, conversions) */
    const int *oap,*oa;                          /* source -> required atoms */
} Prob;
static int cmpd(const void*a,const void*b){ double x=*(double*)a,y=*(double*)b; return x<y?-1:x>y; }
static double tau_of(const Prob*P,const double*tau,int a){ return P->aamt[a]<=P->cur[P->akey[a]]?0.0:tau[a]; }

static int compute_tau(const Prob*P,int nb,const int*ids,double*tau){
    int na=P->natom,nk=P->nkey; double inf=INFINITY; int rc=-1;
    char *present=calloc(na+1,1),*kseen=calloc(nk+1,1);
    double *mv=calloc(na+1,sizeof(double)),*base=calloc(nk+1,sizeof(double));
    int *order=malloc((nk+1)*sizeof(int)),no=0,*cnt=calloc(nk+2,sizeof(int)); int N=0;
    int *pj=0,*prq=0; double *pvv=0,*ct=0;
    for(int i=0;i<na;i++) tau[i]=0;
    for(int q=0;q<nb;q++){ Block*b=&B[ids[q]]; N+=b->n;
        for(int j=0;j<b->n;j++) if(b->kind[j]==ACT) for(int r=b->rp[j];r<b->rp[j+1];r++){
            int a=b->ra[r],k=P->akey[a]; present[a]=1;
            if(!kseen[k]){ kseen[k]=1; if(P->ktype[k]!=K_XP) order[no++]=k; } } }
    for(int q=0;q<nb;q++){ Block*b=&B[ids[q]];
        for(int j=0;j<b->n;j++) if(b->kind[j]==ACT) for(int p=b->pp[j];p<b->pp[j+1];p++){
            int k=b->pk[p]; double v=b->pv[p]; if(!kseen[k]||v<=0) continue;
            if(P->ktype[k]!=K_XP){ cnt[k+1]++; continue; }
            int m=-1; for(int r=b->rp[j];r<b->rp[j+1];r++){ int a=b->ra[r]; if(P->akey[a]==k&&a>m) m=a; }
            if(m<0){ if(v>base[k]) base[k]=v; } else if(v>mv[m]) mv[m]=v; } }
    for(int k=0;k<nk;k++) if(kseen[k]&&P->ktype[k]==K_XP){
        double prev=P->cur[k],tt=0,m=base[k]; int ptr=P->kap[k];
        for(int a=P->kap[k];a<P->kap[k+1];a++){
            if(!present[a]||P->aamt[a]<=P->cur[k]) continue;
            while(ptr<P->kap[k+1]&&P->aamt[ptr]<=prev){ if(mv[ptr]>m) m=mv[ptr]; ptr++; }
            tt=m>0?tt+(P->aamt[a]-prev)/m:inf; tau[a]=tt; prev=P->aamt[a]; } }
    for(int k=0;k<nk;k++) cnt[k+1]+=cnt[k];
    int tot=cnt[nk]; pj=malloc((tot+1)*sizeof(int)); prq=malloc((tot+1)*sizeof(int)); pvv=malloc((tot+1)*sizeof(double));
    int *fill=malloc((nk+1)*sizeof(int)); memcpy(fill,cnt,(nk+1)*sizeof(int));
    ct=malloc((N+1)*sizeof(double));
    int g=0;
    for(int q=0;q<nb;q++){ Block*b=&B[ids[q]];
        for(int j=0;j<b->n;j++,g++) if(b->kind[j]==ACT) for(int p=b->pp[j];p<b->pp[j+1];p++){
            int k=b->pk[p]; if(!kseen[k]||b->pv[p]<=0||P->ktype[k]==K_XP) continue;
            int m=-1; for(int r=b->rp[j];r<b->rp[j+1];r++){ int a=b->ra[r]; if(P->akey[a]==k&&a>m) m=a; }
            int f=fill[k]++; pj[f]=g; prq[f]=m; pvv[f]=b->pv[p]; } }
    for(int it=0;it<4;it++){
        g=0;
        for(int q=0;q<nb;q++){ Block*b=&B[ids[q]]; for(int j=0;j<b->n;j++,g++){ double t=0;
            if(b->kind[j]==ACT) for(int r=b->rp[j];r<b->rp[j+1];r++){ double x=tau_of(P,tau,b->ra[r]); if(x>t) t=x; }
            ct[g]=t; } }
        for(int o=0;o<no;o++){ int k=order[o]; double ex=inf;
            for(int s=P->kop[k];s<P->kop[k+1];s++){ double t=0;
                for(int x=P->oap[s];x<P->oap[s+1];x++){ double y=tau_of(P,tau,P->oa[x]); if(y>t) t=y; }
                if(t<ex) ex=t; }
            for(int a=P->kap[k];a<P->kap[k+1];a++){ double need=P->aamt[a]-P->cur[k]; if(!present[a]||need<=0) continue;
                double mt=inf,mx=0;
                for(int f=cnt[k];f<cnt[k+1];f++) if(prq[f]<a){ if(ct[pj[f]]<mt) mt=ct[pj[f]]; if(pvv[f]>mx) mx=pvv[f]; }
                double t=mx>0?mt+need/mx:inf; tau[a]=t<ex?t:ex; } } }
    rc=N;
    free(present);free(kseen);free(mv);free(base);free(order);free(cnt);free(pj);free(prq);free(pvv);free(fill);free(ct);
    return rc;
}

/* result buffers, valid until the next call */
static int *Ri,*Ci,nnz,capz; static double *Vv;
static void put(int r,int c,double v){ if(v==0) return;
    if(nnz==capz){ capz=capz?2*capz:1<<18; Ri=realloc(Ri,capz*sizeof(int)); Ci=realloc(Ci,capz*sizeof(int)); Vv=realloc(Vv,capz*sizeof(double)); }
    Ri[nnz]=r; Ci[nnz]=c; Vv[nnz++]=-v; }
static double *Rhs; static int nR,capR;
static int newrow(double rhs){ if(nR==capR){ capR=capR?2*capR:4096; Rhs=realloc(Rhs,capR*sizeof(double)); } Rhs[nR]=-rhs; return nR++; }
static int *Keep,capK; static double *Thr; static int capT;
API const int* out_i(void){return Ri;} API const int* out_j(void){return Ci;} API const double* out_v(void){return Vv;}
API const double* out_rhs(void){return Rhs;} API const int* out_keep(void){return Keep;} API const double* out_thr(void){return Thr;}

/* Layout: rows [threshold rows][item rows: nitem][gp][farm][late start][agility][passive]
   info: ncol, nnz, nrow, nthr, index of first item row
   goal: ng (xp key, target) pairs; irow: key -> item row or -1; irhs/gprhs: right hand sides */
API int assemble(int nkey,int natom,const int*ktype,const int*akey,const double*aamt,const int*kap,const double*cur,
    const int*kop,const int*oap,const int*oa,int nb,const int*ids,double UB,
    int ng,const int*gk,const double*gt,const int*irow,int nitem,const double*irhs,double gprhs,
    int ncat,const double*nplots,int nslot,double*tau,int*info){
    Prob P={nkey,natom,ktype,akey,aamt,kap,cur,0,kop,oap,oa};
    int N=0; for(int q=0;q<nb;q++) N+=B[ids[q]].n;
    if(N>capK){ capK=2*N; Keep=realloc(Keep,capK*sizeof(int)); }
    double *ctau=calloc(N+1,sizeof(double)); int *bi=malloc((N+1)*sizeof(int)),*bj=malloc((N+1)*sizeof(int));
    int n=0,g=0; nnz=0; nR=0;
    if(UB>0) compute_tau(&P,nb,ids,tau);
    for(int q=0;q<nb;q++){ Block*b=&B[ids[q]]; for(int j=0;j<b->n;j++,g++){
        double t=0; if(UB>0) for(int r=b->rp[j];r<b->rp[j+1];r++){ double x=tau_of(&P,tau,b->ra[r]); if(x>t) t=x; }
        if(UB>0&&!(t<UB)) continue;
        Keep[n]=g; ctau[n]=t; bi[n]=ids[q]; bj[n]=j; n++; } }
    /* threshold rows */
    char *seen=calloc(natom+1,1); int nthr=0;
    for(int c=0;c<n;c++){ Block*b=&B[bi[c]]; for(int r=b->rp[bj[c]];r<b->rp[bj[c]+1];r++) seen[b->ra[r]]=1; }
    for(int z=0;z<ng;z++){ int k=gk[z]; double L=gt[z],c0=cur[k]; if(L<=c0) continue;
        int first=nR,na=kap[k+1]-kap[k];
        double *ths=malloc((na+1)*sizeof(double)); int nt=0;
        for(int a=kap[k];a<kap[k+1];a++) if(seen[a]&&aamt[a]>c0&&aamt[a]<L) ths[nt++]=aamt[a];
        ths[nt++]=L;
        if(nthr+nt>capT){ capT=2*(nthr+nt); Thr=realloc(Thr,2*capT*sizeof(double)); }
        for(int t=0;t<nt;t++){ newrow(ths[t]-c0); Thr[2*nthr]=k; Thr[2*nthr+1]=ths[t]; nthr++; }
        for(int c=0;c<n;c++){ Block*b=&B[bi[c]]; int j=bj[c]; for(int p=b->pp[j];p<b->pp[j+1];p++) if(b->pk[p]==k){
            double ra=-1; for(int r=b->rp[j];r<b->rp[j+1];r++) if(akey[b->ra[r]]==k&&aamt[b->ra[r]]>ra) ra=aamt[b->ra[r]];
            for(int t=0;t<nt;t++) if(ra<ths[t]) put(first+t,c,b->pv[p]); } }
        free(ths); }
    int ir=nR; for(int i=0;i<nitem;i++) newrow(irhs[i]);
    int gr=newrow(gprhs);
    int *farm=malloc((ncat+1)*sizeof(int)),*pas=malloc((ncat+1)*sizeof(int)),*sl=calloc(nslot+2,sizeof(int));
    for(int i=0;i<ncat;i++) farm[i]=pas[i]=-1;
    for(int c=0;c<n;c++){ Block*b=&B[bi[c]]; int j=bj[c];
        for(int p=b->pp[j];p<b->pp[j+1];p++){ int r=irow[b->pk[p]]; if(r>=0) put(ir+r,c,b->pv[p]); }
        put(gr,c,b->gp[j]);
        if(b->kind[j]==FARM&&farm[b->cat[j]]<0) farm[b->cat[j]]=newrow(0);
        if(b->kind[j]==ACT&&b->slot[j]>=0) sl[b->slot[j]]=1; }
    for(int i=0;i<ncat;i++) if(farm[i]>=0) for(int c=0;c<n;c++){ Block*b=&B[bi[c]]; int j=bj[c];
        if(b->kind[j]==ACT) put(farm[i],c,nplots[i]); else if(b->kind[j]==FARM&&b->cat[j]==i) put(farm[i],c,-b->len[j]); }
    if(UB>0){ double *lv=malloc((n+1)*sizeof(double)); int nl=0,u=0;
        for(int c=0;c<n;c++) if(ctau[c]>0) lv[nl++]=ctau[c];
        qsort(lv,nl,sizeof(double),cmpd); for(int i=0;i<nl;i++) if(!i||lv[i]!=lv[i-1]) lv[u++]=lv[i];
        double last=-1; if(u) for(int i=0;i<16;i++){ double th=lv[(int)((double)(i*(u-1))/15)]; if(th==last) continue; last=th;
            int r=newrow(0); for(int c=0;c<n;c++) if(B[bi[c]].kind[bj[c]]==ACT) put(r,c,ctau[c]>=th?1-(1+th/UB):1); }
        free(lv); }
    for(int k=1;k<nslot;k++) if(sl[k]){ int r=newrow(0); for(int c=0;c<n;c++){ Block*b=&B[bi[c]]; int j=bj[c]; if(b->kind[j]!=ACT) continue;
        if(b->slot[j]==k) put(r,c,-b->aps[j]); else if(b->slot[j]==k-1) put(r,c,b->aps[j]); } }
    for(int c=0;c<n;c++){ Block*b=&B[bi[c]]; int j=bj[c]; if(b->kind[j]==PASSIVE&&pas[b->cat[j]]<0) pas[b->cat[j]]=newrow(0); }
    for(int i=0;i<ncat;i++) if(pas[i]>=0) for(int c=0;c<n;c++){ Block*b=&B[bi[c]]; int j=bj[c];
        if(b->kind[j]==PASSIVE){ if(b->cat[j]==i) put(pas[i],c,-b->len[j]); }
        else if(b->kind[j]==ACT&&b->cat[j]>=0&&b->cat[j]!=i) put(pas[i],c,1); }
    info[0]=n; info[1]=nnz; info[2]=nR; info[3]=nthr; info[4]=ir;
    free(ctau);free(bi);free(bj);free(seen);free(farm);free(pas);free(sl);
    return 0;
}
