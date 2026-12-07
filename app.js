const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),msg=t=>$('msg').textContent=t;
const WEB={title:'Dataset penelitian · 899 alternatif',note:'Hasil tersimpan dari penelitian; bobot ditetapkan dengan AHP.',rows:DATA,info:'4 klaster (hasil penelitian)',
crit:[['Pendapatan keluarga bulanan','cost',50],['Sumber pembiayaan','benefit',9.91],['Porsi biaya kuliah sendiri','benefit',17.97],['Jam kerja per minggu','benefit',5.46],['Dukungan ke keluarga','benefit',16.67]]};
let lastImport=null,cur=null,page=0,wb,fname,hdr,body;
let researchCache=null;
function researchSession(){if(researchCache)return researchCache;const ids=RESEARCH_INPUT.map(r=>r[0]),X=RESEARCH_INPUT.map(r=>r.slice(1)),types=WEB.crit.map(r=>r[1]),names=WEB.crit.map(r=>r[0]),initialWeights=WEB.crit.map(r=>r[2]);const R=analyze(ids,X,types,'manual',initialWeights);const source={R,X,ids,names,types,title:'Dataset penelitian Bangladesh'};return researchCache={title:'Simulasi dataset penelitian',note:'899 alternatif asli dari lembar Data_Mentah dan Kode. Hasil dihitung ulang dengan algoritma web, bukan salinan hasil artikel.',rows:R.rows,crit:names.map((n,j)=>[n,types[j],R.w[j]*100]),source,initialWeights,info:`${R.k} klaster · Silhouette ${R.sil.toFixed(3)}`,research:true};}
/* ---------- routing ---------- */
const views=['home','import','hasil','metode','tentang'];
function route(){let h=location.hash.replace('#/','')||'home';if(h==='web'){cur=researchSession();page=0;h='hasil'}if(h==='hasil'&&!cur)h='home';if(!views.includes(h))h='home';
views.forEach(v=>$('v-'+v).hidden=v!==h);document.querySelectorAll('#top-nav a').forEach(a=>{const active=a.dataset.v===(['hasil','import'].includes(h)?'home':h);a.classList.toggle('on',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});if(h==='hasil')show();if(h==='metode')showMethodTrace();scrollTo(0,0)}
addEventListener('hashchange',route);
/* ---------- hasil ---------- */
function show(){const c=cur,R=c.rows,cnt=t=>R.filter(r=>r[4]===t).length;$('rt').textContent=c.title;$('rn').textContent=c.note;
$('cards').innerHTML=[['Total',R.length,''],['Rendah',cnt('Rendah'),'lo'],['Sedang',cnt('Sedang'),'mi'],['Tinggi',cnt('Tinggi'),'hi']].map(([a,b,k])=>`<div class="card ${k}"><small>${a}</small><b>${b}</b></div>`).join('');
$('stack').innerHTML=['Rendah','Sedang','Tinggi'].map((t,i)=>{const n=cnt(t);return n?`<div class="seg ${['lo','mi','hi'][i]}" style="flex:${n}">${t} ${(100*n/R.length).toFixed(1)}%</div>`:''}).join('');
$('stack').setAttribute('aria-label', ['Rendah','Sedang','Tinggi'].map(t=>t+' '+(100*cnt(t)/R.length).toFixed(1)+'%').join(', '));$('stack').setAttribute('role','img');
$('ct').innerHTML='<thead><tr><th>Kriteria</th><th>Tipe</th><th>Bobot masukan</th><th>Bobot efektif</th></tr></thead><tbody>'+c.crit.map(x=>`<tr><td>${esc(x[0])}</td><td>${x[1]==='cost'?'Cost':'Benefit'}</td><td>${c.source?`<input class="result-weight" type="number" min="0" step="any" aria-label="Bobot ${esc(x[0])}" value="${Number(x[2].toFixed(8))}">` : x[2].toFixed(2)+'%'}</td><td class=effective>${x[2].toFixed(2)}%</td></tr>`).join('')+'</tbody>';
$('research-guide').hidden=!c.research;$('weight-controls').hidden=!c.source;$('weight-note').textContent=c.source?'Ubah bobot di tabel. Nilai akan dihitung ulang otomatis. Bobot efektif dinormalisasi menjadi 100%.':'Bobot penelitian tersimpan. Data asli lima kriteria tidak tersedia pada paket ini, sehingga perhitungan ulang dataset bawaan belum dapat dilakukan.';$('weight-status').textContent=c.source?'Total bobot efektif: 100%':''; $('ri').textContent=c.info;const ks=[...new Set(R.map(r=>r[1]))].sort((a,b)=>a-b);$('cluster').innerHTML='<option value="">Semua klaster</option>'+ks.map(k=>`<option>${k}</option>`).join('');$('search').value=$('risk').value='';render()}
function render(){const q=$('search').value.toLowerCase(),o=$('order').value,f=cur.rows.filter(r=>String(r[0]).toLowerCase().includes(q)&&(!$('risk').value||r[4]===$('risk').value)&&(!$('cluster').value||r[1]==$('cluster').value));
f.sort(o==='rank'?(a,b)=>a[3]-b[3]||String(a[0]).localeCompare(b[0]):o==='reverse'?(a,b)=>b[3]-a[3]:(a,b)=>String(a[0]).localeCompare(String(b[0])));
const n=Math.max(1,Math.ceil(f.length/15));page=Math.min(page,n-1);cur.f=f;
const source=cur.source, lookup=new Map(source?source.R.rows.map((r,i)=>[r,source.X[i]]):[]);$('result-head').innerHTML='<tr><th>ID</th>'+ (source?source.names.map((n,j)=>`<th scope="col" class="attribute-head">${cur.research?`<span class="attribute-code">C${j+1}</span>`:''}<span class="attribute-name">${esc(n)}</span></th>`).join(''):'')+'<th>Klaster</th><th>Skor V</th><th>Peringkat</th><th>Kategori</th></tr>'; $('records').innerHTML=f.slice(page*15,page*15+15).map(r=>`<tr><td>${esc(r[0])}</td>${(lookup.get(r)||[]).map(v=>`<td>${esc(v)}</td>`).join('')}<td>${r[1]}</td><td>${r[2].toFixed(4)}</td><td>${r[3]}</td><td><span class="tag ${{Tinggi:'hi',Sedang:'mi',Rendah:'lo'}[r[4]]}">${r[4]}</span></td></tr>`).join('')||`<tr><td colspan="${(source?source.names.length:0)+5}">Tidak ada hasil.</td></tr>`;
$('count').textContent=`${f.length} data · ${page+1}/${n}`;$('prev').disabled=!page;$('next').disabled=page>=n-1}
for(const i of ['search','risk','cluster','order'])$(i).oninput=()=>{page=0;render()};$('prev').onclick=()=>{page--;render()};$('next').onclick=()=>{page++;render()};
$('export').onclick=()=>{const b=new Blob(['ID,Klaster,Skor,Peringkat,Kategori\n'+cur.f.map(r=>r.map(x=>`"${x}"`).join(',')).join('\n')],{type:'text/csv'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='finansia-hasil.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
/* ---------- import ---------- */
const num=v=>{const s=String(v??'').trim().replace(',','.');return s===''||!Number.isFinite(Number(s))?NaN:Number(s)};
$('file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(typeof XLSX==='undefined')throw Error('Pembaca Excel belum termuat. Periksa koneksi internet.');fname=f.name;wb=XLSX.read(await f.arrayBuffer(),{type:'array'});$('sheet').innerHTML=wb.SheetNames.map(n=>`<option>${esc(n)}</option>`).join('');loadSheet()}catch(x){msg(x.message)}};
$('sheet').onchange=()=>{try{loadSheet()}catch(x){msg(x.message)}};
$('wmode').onchange=()=>$('crit').classList.toggle('manual',$('wmode').value==='manual');
function loadSheet(){const raw=XLSX.utils.sheet_to_json(wb.Sheets[$('sheet').value],{header:1,defval:'',blankrows:false});if(raw.length<11||raw[0].length<2)throw Error('Butuh header, minimal 2 kolom, dan 10 baris data.');
hdr=raw[0].map((h,i)=>String(h||'Kolom '+(i+1)));body=raw.slice(1);
const isNum=hdr.map((_,j)=>{const v=body.map(r=>r[j]).filter(x=>String(x).trim()!=='');return v.length>0&&v.filter(x=>!Number.isNaN(num(x))).length>=.9*v.length}),idj=isNum.indexOf(false);
$('idcol').innerHTML='<option value="-1">Nomor baris otomatis</option>'+hdr.map((h,i)=>`<option value="${i}" ${i===idj?'selected':''}>${esc(h)}</option>`).join('');
const rows=hdr.map((h,j)=>{if(!isNum[j])return'';const v=body.map(r=>num(r[j])).filter(x=>!Number.isNaN(x));return`<tr data-j="${j}"><td><input type="checkbox" class="use" ${/^(id|index|no|nomor)$/i.test(h)?'':'checked'}></td><td>${esc(h)}<small>${Math.min(...v)} – ${Math.max(...v)}</small></td><td><select class="typ"><option value="benefit">Benefit (↑ prioritas naik)</option><option value="cost" ${/^C1$/i.test(h)?'selected':''}>Cost (↑ prioritas turun)</option></select></td><td class="wcol"><input type="number" class="wt" min="0" step="any" value="1"></td></tr>`}).join('');
if(!rows)throw Error('Tidak ada kolom angka pada lembar ini.');$('crit').querySelector('tbody').innerHTML=rows;$('cfg').hidden=false;msg(`${body.length} baris dibaca. Atur kriteria di bawah.`)}
$('run').onclick=()=>{try{const rs=[...document.querySelectorAll('#crit tbody tr')].filter(r=>r.querySelector('.use').checked);if(rs.length<2)throw Error('Pilih minimal 2 kriteria.');
const js=rs.map(r=>+r.dataset.j),types=rs.map(r=>r.querySelector('.typ').value),man=rs.map(r=>+r.querySelector('.wt').value);if(man.some(v=>!(v>=0)))throw Error('Bobot manual harus angka ≥ 0.');
const idj=+$('idcol').value,ids=[],X=[];let drop=0;body.forEach((r,i)=>{const v=js.map(j=>num(r[j]));if(v.some(Number.isNaN)){drop++;return}X.push(v);ids.push(idj>=0&&String(r[idj]).trim()?String(r[idj]).trim():'U-'+String(i+1).padStart(4,'0'))});
if(X.length<10||X.length>3000)throw Error(`Dibutuhkan 10–3000 baris valid (terbaca ${X.length}).`);msg('Menghitung…');
setTimeout(()=>{try{const R=analyze(ids,X,types,$('wmode').value,man);lastImport={R,X,ids,names:js.map(j=>hdr[j]),types,title:fname};cur={title:fname,rows:R.rows,note:drop?`${drop} baris kosong/tidak valid dikeluarkan.`:'Seluruh baris valid digunakan.',crit:js.map((j,q)=>[hdr[j],types[q],R.w[q]*100]),source:lastImport,initialWeights:R.w.map(v=>v*100),info:`${R.k} klaster dipilih otomatis · Silhouette ${R.sil.toFixed(3)} · dicoba k=${R.ms.map(m=>m.k).join(', ')}`};page=0;msg('');location.hash='#/hasil'}catch(x){msg(x.message)}},30)}catch(x){msg(x.message)}};
route();
function methodTable(headers,rows){return '<div class="tablebox"><table><thead><tr>'+headers.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function f3(x){return Number(x).toFixed(3)}
function traceTables(R,X,ids,names){const t=R.trace;return methodTable(['Kriteria','Bobot','A+','A−'],names.map((n,j)=>[n,f3(R.w[j]),f3(t.pos[j]),f3(t.neg[j])]))+methodTable(['k','Silhouette','Klaster terkecil','Status'],R.ms.map(m=>[m.k,f3(m.s),f3(m.min*100)+'%',m.k===R.k?'Terpilih':'—']))+methodTable(['ID',...names.map(n=>'x: '+n),...names.map(n=>'z: '+n),'D+','D−','V','Peringkat','Klaster','Kategori'],X.slice(0,10).map((x,i)=>[ids[i],...x.map(f3),...t.Z[i].map(f3),f3(t.Dplus[i]),f3(t.Dminus[i]),f3(R.rows[i][2]),R.rows[i][3],R.rows[i][1],R.rows[i][4]]))}
function showMethodTrace(){const el=$('method-trace');if(!cur?.source&&!lastImport){el.innerHTML='<p>Impor dataset dahulu untuk melihat rincian</p><a class="btn" href="#/import">Import dataset saya</a>';return}const {R,X,ids,names,title}=cur?.source||lastImport;el.innerHTML='<p>Dataset aktif: '+esc(title)+' · k = '+R.k+'</p>'+traceTables(R,X,ids,names)}
function methodExample(){const X=[[8,2,1],[6,4,2],[3,7,4],[2,9,5]],ids=['A','B','C','D'],names=['C1 (cost)','C2 (benefit)','C3 (benefit)'],R=analyze(ids,X,['cost','benefit','benefit'],'equal'),t=R.trace;const tab=(h,r)=>methodTable(h,r);$('ex1').innerHTML=tab(['ID',...names],X.map((x,i)=>[ids[i],...x]));$('ex2').innerHTML=tab(['ID',...names],t.Z.map((z,i)=>[ids[i],...z.map(f3)]));$('ex3').innerHTML=tab(['Kriteria','Bobot'],names.map((n,j)=>[n,f3(R.w[j])]));$('ex4').innerHTML=tab(['ID','Klaster'],R.rows.map(r=>r.slice(0,2)));$('ex5').innerHTML=tab(['k','Silhouette','Status'],R.ms.map(m=>[m.k,f3(m.s),m.k===R.k?'Terpilih':'—']));$('ex6').innerHTML=tab(['Kriteria','Norma vektor','A+','A−'],names.map((n,j)=>[n,f3(t.nm[j]),f3(t.pos[j]),f3(t.neg[j])]))+tab(['ID','Y1','Y2','Y3','D+','D−','V','Peringkat'],R.rows.map((r,i)=>[r[0],...t.Y[i].map(f3),f3(t.Dplus[i]),f3(t.Dminus[i]),f3(r[2]),r[3]]));$('ex7').innerHTML=tab(['Klaster','Rata-rata V','Kategori'],Array.from({length:R.k},(_,j)=>{const g=R.rows.filter(r=>r[1]===j+1);return[j+1,f3(g.reduce((s,r)=>s+r[2],0)/g.length),g[0][4]]}))}
methodExample();

// Visual only: reveal each method section once per visit as it enters the viewport.
(()=>{
 const panel=document.getElementById('v-metode');
 if(!panel || !('IntersectionObserver' in window)) return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const items=[...panel.querySelectorAll('.method-step,.method-trace-panel')];
 let observer;
 function refresh(){
  if(observer) observer.disconnect();
  items.forEach(el=>el.classList.remove('reveal-pending','reveal-visible'));
  if(panel.hidden || motion.matches) return;
  observer=new IntersectionObserver(entries=>{
   entries.forEach(({target,isIntersecting})=>{
    if(!isIntersecting) return;
    target.classList.remove('reveal-pending');target.classList.add('reveal-visible');observer.unobserve(target);
   });
  },{threshold:0,rootMargin:'0px 0px -24px 0px'});
  items.forEach(el=>{el.classList.add('reveal-pending');observer.observe(el)});
 }
 addEventListener('hashchange',refresh);
 if(motion.addEventListener) motion.addEventListener('change',refresh);
 panel.addEventListener('focusin',e=>{const el=e.target.closest('.reveal-pending');if(el){el.classList.remove('reveal-pending');if(observer)observer.unobserve(el)}});
 refresh();
})();

// Reweight TOPSIS with the existing cluster assignments and original data.
let weightTimer;
function updateWeights(values){
 const c=cur;if(!c?.source)return;
 const sum=values.reduce((a,b)=>a+b,0);
 if(values.some(v=>!Number.isFinite(v)||v<0)||!Number.isFinite(sum)||sum<=0){$('weight-status').textContent='Masukkan bobot angka tidak negatif dengan total lebih dari nol. Hasil terakhir tetap ditampilkan.';return;}
 const {R,X,ids,types}=c.source;
 const next=reweight(R,X,ids,types,values);
 c.source.R=next;c.rows=next.rows;c.crit.forEach((x,j)=>x[2]=next.w[j]*100);
 const filters=['search','risk','cluster','order'].map(id=>$(id).value);
 const inputs=[...document.querySelectorAll('.result-weight')], raw=inputs.map(x=>x.value), focused=inputs.indexOf(document.activeElement);show();document.querySelectorAll('.result-weight').forEach((field,j)=>{field.value=values[j];if(j===focused)field.focus({preventScroll:true})});['search','risk','cluster','order'].forEach((id,i)=>$(id).value=filters[i]);page=0;render();
 $('weight-status').textContent='Hasil diperbarui. Total bobot efektif: 100%.';
}
$('ct').addEventListener('input',e=>{if(!e.target.matches('.result-weight'))return;clearTimeout(weightTimer);const c=cur;weightTimer=setTimeout(()=>{if(cur===c&&['#/hasil','#/web'].includes(location.hash))updateWeights([...document.querySelectorAll('.result-weight')].map(x=>x.value.trim()===''?NaN:Number(x.value)))},650)});
$('weight-reset').onclick=()=>{clearTimeout(weightTimer);updateWeights(cur.initialWeights)};
$('weight-equal').onclick=()=>{clearTimeout(weightTimer);updateWeights(cur.crit.map(()=>1))};
$('weight-apply').onclick=()=>{clearTimeout(weightTimer);updateWeights([...document.querySelectorAll('.result-weight')].map(x=>x.value.trim()===''?NaN:Number(x.value)))};

// Method contents: scroll without changing SPA hash or calculation state.
(()=>{
 const panel=$('v-metode'), sidebar=panel.querySelector('.method-sidebar');
 const buttons=[...sidebar.querySelectorAll('[data-method]')];
 const targets=buttons.map(b=>$(b.dataset.method));
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let frame=0;
 function mark(i){buttons.forEach((b,j)=>{if(i===j)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});if(innerWidth<=768){const nav=sidebar.querySelector('nav'),b=buttons[i];if(b.offsetLeft<nav.scrollLeft||b.offsetLeft+b.offsetWidth>nav.scrollLeft+nav.clientWidth)nav.scrollLeft=b.offsetLeft-nav.offsetLeft-12;}}
 function update(){frame=0;if(panel.hidden)return;const top=innerWidth<=768?sidebar.getBoundingClientRect().bottom+24:document.querySelector('.top').getBoundingClientRect().bottom+32;let i=0;targets.forEach((t,j)=>{if(t.getBoundingClientRect().top<=top)i=j});if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)i=targets.length-1;mark(i)}
 function schedule(){if(!frame)frame=requestAnimationFrame(update)}
 buttons.forEach((b,i)=>b.addEventListener('click',()=>{const t=targets[i],parent=t.closest('.reveal-pending');if(parent)parent.classList.remove('reveal-pending');t.focus({preventScroll:true});t.scrollIntoView({behavior:motion.matches?'instant':'smooth',block:'start'});mark(i)}));
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);addEventListener('hashchange',schedule);schedule();
})();
