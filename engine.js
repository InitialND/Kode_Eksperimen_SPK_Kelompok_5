const rng=s=>()=>((s=Math.imul(1664525,s)+1013904223|0)>>>0)/4294967296,
d2=(a,b)=>{let s=0;for(let j=0;j<a.length;j++)s+=(a[j]-b[j])**2;return s},
near=(x,c)=>{let b=0,bd=Infinity;c.forEach((y,i)=>{const v=d2(x,y);if(v<bd){bd=v;b=i}});return b};
function kmeans(Z,k,rand){const n=Z.length;let best;for(let r=0;r<10;r++){let c=[Z[Math.floor(rand()*n)]];while(c.length<k){const ds=Z.map(x=>Math.min(...c.map(y=>d2(x,y)))),sum=ds.reduce((a,b)=>a+b,0);let t=rand()*sum,i=0;while(i<n-1&&(t-=ds[i])>=0)i++;c.push(Z[i])}
for(let it=0;it<100;it++){const a=Z.map(x=>near(x,c)),nc=c.map((o,j)=>{const g=Z.filter((_,i)=>a[i]===j);return g.length?g[0].map((_,q)=>g.reduce((s,x)=>s+x[q],0)/g.length):o}),sh=nc.reduce((s,x,j)=>s+d2(x,c[j]),0);c=nc;if(sh<1e-9)break}
const a=Z.map(x=>near(x,c)),w=Z.reduce((s,x,i)=>s+d2(x,c[a[i]]),0);if(!best||w<best.w)best={a,w}}return best}
function sil(Z,a,k){const n=Z.length,cnt=Array(k).fill(0);a.forEach(i=>cnt[i]++);let t=0;for(let i=0;i<n;i++){const s=Array(k).fill(0);for(let l=0;l<n;l++)if(l!==i)s[a[l]]+=Math.sqrt(d2(Z[i],Z[l]));const ci=a[i];if(cnt[ci]<2)continue;const A=s[ci]/(cnt[ci]-1);let B=Infinity;for(let j=0;j<k;j++)if(j!==ci&&cnt[j])B=Math.min(B,s[j]/cnt[j]);const m=Math.max(A,B);t+=m?(B-A)/m:0}return t/n}
/* X: n×m angka · types: 'benefit'|'cost' per kriteria · mode: equal|manual|entropy */
function analyze(ids,X,types,mode,manual){const n=X.length,m=types.length,M=[...Array(m).keys()],col=j=>X.map(r=>r[j]),
lo=M.map(j=>Math.min(...col(j))),hi=M.map(j=>Math.max(...col(j))),
Z=X.map(r=>r.map((v,j)=>{const t=hi[j]>lo[j]?(v-lo[j])/(hi[j]-lo[j]):0;return types[j]==='cost'?1-t:t}));let w;
if(mode==='manual'){const s=manual.reduce((a,b)=>a+b,0);if(!(s>0))throw Error('Total bobot manual harus lebih dari 0.');w=manual.map(v=>v/s)}
else if(mode==='entropy'){const d=M.map(j=>{const c=Z.map(z=>z[j]+1e-6),s=c.reduce((a,b)=>a+b,0);return 1+c.reduce((t,v)=>t+v/s*Math.log(v/s),0)/Math.log(n)}),s=d.reduce((a,b)=>a+b,0);w=s>1e-12?d.map(v=>v/s):M.map(()=>1/m)}
else w=M.map(()=>1/m);
const uq=new Set(Z.map(String)).size;if(uq<3)throw Error('Data terlalu seragam: dibutuhkan minimal 3 profil berbeda.');
const rand=rng(42),ms=[];for(let k=2;k<=Math.min(8,uq,n-1);k++){const b=kmeans(Z,k,rand),cnt=Array(k).fill(0);b.a.forEach(i=>cnt[i]++);if(cnt.includes(0))continue;ms.push({k,a:b.a,s:sil(Z,b.a,k),min:Math.min(...cnt)/n})}
if(!ms.length)throw Error('Klaster tidak dapat dibentuk dari data ini.');const ok=ms.filter(x=>x.min>=.03),pk=[...(ok.length?ok:ms)].sort((p,q)=>q.s-p.s)[0],K=pk.k;
const nm=M.map(j=>Math.sqrt(X.reduce((s,r)=>s+r[j]**2,0))||1),Y=X.map(r=>r.map((v,j)=>v/nm[j]*w[j])),cy=j=>Y.map(y=>y[j]),
pos=M.map(j=>(types[j]==='cost'?Math.min:Math.max)(...cy(j))),neg=M.map(j=>(types[j]==='cost'?Math.max:Math.min)(...cy(j))),
V=Y.map(y=>{const p=Math.sqrt(d2(y,pos)),q=Math.sqrt(d2(y,neg));return p+q?q/(p+q):.5}),
u=[...new Set(V.map(v=>v.toFixed(12)))].sort((a,b)=>b-a),avg=Array(K).fill(0),cn=Array(K).fill(0);
pk.a.forEach((c,i)=>{avg[c]+=V[i];cn[c]++});const ord=avg.map((s,c)=>[c,s/cn[c]]).sort((p,q)=>p[1]-q[1]).map(x=>x[0]),
cat=c=>{const r=ord.indexOf(c);return r===0?'Rendah':r===K-1?'Tinggi':'Sedang'};
return{trace:{Z,Y,pos,neg,nm,Dplus:Y.map(y=>Math.sqrt(d2(y,pos))),Dminus:Y.map(y=>Math.sqrt(d2(y,neg)))},w,k:K,sil:pk.s,ms:ms.map(({k,s,min})=>({k,s,min})),rows:ids.map((id,i)=>[id,pk.a[i]+1,V[i],u.indexOf(V[i].toFixed(12))+1,cat(pk.a[i])])}}
if(typeof module!=='undefined')module.exports={analyze};

function reweight(R,X,ids,types,manual){const M=types.map((_,j)=>j),sum=manual.reduce((a,b)=>a+b,0);if(!Number.isFinite(sum)||sum<=0||manual.some(v=>!Number.isFinite(v)||v<0))throw Error("Bobot tidak valid");const w=manual.map(v=>v/sum),K=R.k,Z=R.trace.Z,ms=R.ms,pk={a:R.rows.map(r=>r[1]-1),s:R.sil};
const nm=M.map(j=>Math.sqrt(X.reduce((s,r)=>s+r[j]**2,0))||1),Y=X.map(r=>r.map((v,j)=>v/nm[j]*w[j])),cy=j=>Y.map(y=>y[j]),
pos=M.map(j=>(types[j]==='cost'?Math.min:Math.max)(...cy(j))),neg=M.map(j=>(types[j]==='cost'?Math.max:Math.min)(...cy(j))),
V=Y.map(y=>{const p=Math.sqrt(d2(y,pos)),q=Math.sqrt(d2(y,neg));return p+q?q/(p+q):.5}),
u=[...new Set(V.map(v=>v.toFixed(12)))].sort((a,b)=>b-a),avg=Array(K).fill(0),cn=Array(K).fill(0);
pk.a.forEach((c,i)=>{avg[c]+=V[i];cn[c]++});const ord=avg.map((s,c)=>[c,s/cn[c]]).sort((p,q)=>p[1]-q[1]).map(x=>x[0]),
cat=c=>{const r=ord.indexOf(c);return r===0?'Rendah':r===K-1?'Tinggi':'Sedang'};
return{trace:{Z,Y,pos,neg,nm,Dplus:Y.map(y=>Math.sqrt(d2(y,pos))),Dminus:Y.map(y=>Math.sqrt(d2(y,neg)))},w,k:K,sil:pk.s,ms:ms.map(({k,s,min})=>({k,s,min})),rows:ids.map((id,i)=>[id,pk.a[i]+1,V[i],u.indexOf(V[i].toFixed(12))+1,cat(pk.a[i])])}}
if(typeof module!=="undefined")module.exports.reweight=reweight;
