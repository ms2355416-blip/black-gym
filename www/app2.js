/* التغذية */
const SUPP=['واي بروتين','كرياتين','أوميغا 3','فيتامين د','مالتي فيتامين','BCAA'];
const fv=(f,k,g)=>(f[k]==null||isNaN(f[k]))?null:f[k]*g/100,fmt=(v,d)=>v==null?(d||'غير متاح'):Math.round(v*10)/10;
const bar=(l,v,m,u)=>`<div style="display:flex;justify-content:space-between"><span>${l}</span><b>${Math.round(v)} / ${m} ${u}</b></div><div class="bar"><i style="width:${Math.min(100,v/(m||1)*100)}%"></i></div>`;
let fcat='الكل',fq='',OFFR=[],CUR=null,SC=null;
function water(n){const t=today();db.water[t]=Math.max(0,(db.water[t]||0)+n);save();render()}
function nut(){return`<header class="top"><h1>التغذية</h1></header>${seg(['اليوم','الأطعمة','وصفاتي'],nseg,'setN')}${[nToday,nFoods,nRec][nseg]()}`}
function setN(i){nseg=i;render()}
function nToday(){const t=today(),F=db.food.filter(x=>x.date===t),sm=k=>F.reduce((a,x)=>a+(+x[k]||0),0),g=db.goals,sp=db.supp[t]||[],all=[...SUPP,...db.xs];
 return`<div class="card"><b>إجمالي اليوم</b><div style="margin-top:8px">${bar('السعرات',sm('k'),g.kcal,'kcal')}${bar('البروتين',sm('p'),g.p,'جم')}</div><div class="macro"><div><b>${Math.round(sm('k'))}</b><small>سعرة</small></div><div><b>${Math.round(sm('p'))}</b><small>بروتين</small></div><div><b>${Math.round(sm('c'))}</b><small>كارب</small></div><div><b>${Math.round(sm('f'))}</b><small>دهون</small></div></div></div>
<div class="grid2"><button class="tile" onclick="scanOpen()">${ic('scan')}مسح باركود</button><button class="tile" onclick="manualOpen()">${ic('plus')}إضافة يدوية</button></div>
${MEALS.map(m=>{const L=F.filter(x=>x.meal===m);return`<div class="card"><div style="display:flex;justify-content:space-between"><b>${m}</b><span class="mu">${Math.round(L.reduce((a,x)=>a+x.k,0))} kcal</span></div>${L.map(x=>`<div class="set"><span>${x.n}<br><small>${x.g?x.g+' جم • ':''}${Math.round(x.k)} kcal • ب ${fmt(x.p,0)} • ك ${fmt(x.c,0)} • د ${fmt(x.f,0)}</small></span><button class="x" onclick="delFood(${x.id})">${ic('trash')}</button></div>`).join('')||'<small>لسه مفيش</small>'}</div>`}).join('')}
<h2>المكملات</h2><div class="card"><div class="chips wrap">${all.map((s,i)=>`<span class="chip ${sp.includes(s)?'on':''}" onclick="togSupp(${i})">${s}</span>`).join('')}</div><div class="row"><input id="sn" placeholder="مكمل آخر"><button class="s" onclick="addSupp()">${ic('plus')}</button></div></div>
<h2>المياه</h2><div class="card">${bar('المياه',db.water[t]||0,g.w,'مل')}<div class="row"><button class="g" onclick="water(250)">+250</button><button class="g" onclick="water(500)">+500</button><button class="g" onclick="water(-250)">−</button></div></div>
<h2>احسب أهدافك</h2><div class="card"><div class="row" style="margin:0"><input id="gw" type="number" placeholder="الوزن كجم"><input id="gh" type="number" placeholder="الطول سم"></div><div class="row"><input id="ga" type="number" placeholder="السن"><select id="gs"><option value="5">ذكر</option><option value="-161">أنثى</option></select></div><div class="row"><select id="gl"><option value="1.2">قليل الحركة</option><option value="1.375">تمرين 1-3 أيام</option><option value="1.55" selected>تمرين 3-5 أيام</option><option value="1.725">تمرين 6-7 أيام</option></select><select id="gg"><option value="-400">تنشيف</option><option value="0">ثبات</option><option value="300" selected>تضخيم</option></select></div><div class="row"><button onclick="calcGoals()">احسب واحفظ</button></div><div class="mu" id="go" style="margin-top:8px;font-size:13px"></div></div>`}
function delFood(id){db.food=db.food.filter(x=>x.id!==id);save();render()}
function togSupp(i){const s=[...SUPP,...db.xs][i],t=db.supp[today()]=db.supp[today()]||[],k=t.indexOf(s);k<0?t.push(s):t.splice(k,1);save();render()}
function addSupp(){const v=$('sn').value.trim();if(v&&![...SUPP,...db.xs].includes(v)){db.xs.push(v);save();render()}}
function calcGoals(){const w=+$('gw').value,h=+$('gh').value,a=+$('ga').value;if(!w||!h||!a){alert('كمّل البيانات');return}
 const t=(10*w+6.25*h-5*a+ +$('gs').value)*$('gl').value,k=Math.round((t+ +$('gg').value)/50)*50,p=Math.round(w*1.8),f=Math.round(k*.25/9);
 db.goals={kcal:k,p,f,c:Math.max(0,Math.round((k-p*4-f*9)/4)),w:Math.round(w*35/250)*250};save();$('go').textContent=`سعراتك ${k} • بروتين ${p} جم • دهون ${f} جم • كارب ${db.goals.c} جم • مياه ${db.goals.w} مل (اتحفظوا)`}
function nFoods(){return`<input id="fq" placeholder="ابحث عن طعام (تفاح، فراخ، عيش...)" value="${fq}" oninput="fq=this.value;foodList()"><div class="chips" style="margin-top:8px">${FCATS.map(c=>`<span class="chip ${c===fcat?'on':''}" onclick="fcat='${c}';render()">${c}</span>`).join('')}</div><div id="foodl"></div><button class="g" onclick="offSearch()">${ic('search')}ابحث في Open Food Facts</button>`}
const foodItem=(f,src,i)=>`<div class="item" onclick="showFood(${src}[${i}])"><div class="ico">${ic('food')}</div><div class="tx"><b>${f.n}</b><span>${f.cat||'مضاف'} • لكل 100 جم</span></div><div class="tags"><i>${fmt(f.k,'—')} kcal</i><i>ب ${fmt(f.p,'—')}</i></div></div>`;
function foodList(){const q=fq.trim(),L=FOODS.map((f,i)=>[f,i]).filter(([f])=>(!q||f.n.includes(q))&&(fcat==='الكل'||f.cat===fcat));$('foodl').innerHTML=L.map(([f,i])=>foodItem(f,'FOODS',i)).join('')||'<div class="mu" style="margin:10px 0">مفيش نتائج محلية — جرّب Open Food Facts</div>'}
function offMap(p){if(!p)return null;const n=p.nutriments||{},g=k=>n[k]!=null&&n[k]!==''&&!isNaN(n[k])?+n[k]:null;
 return{n:((p.product_name||'منتج بدون اسم')+(p.brands?' — '+p.brands.split(',')[0]:'')).trim(),cat:'Open Food Facts',k:g('energy-kcal_100g'),p:g('proteins_100g'),c:g('carbohydrates_100g'),f:g('fat_100g'),fi:g('fiber_100g'),su:g('sugars_100g')}}
async function offSearch(){const q=fq.trim();if(!q){alert('اكتب اسم المنتج الأول');return}$('foodl').innerHTML='<div class="mu" style="margin:10px 0">جاري البحث...</div>';
 try{const r=await fetch('https://world.openfoodfacts.org/cgi/search.pl?search_simple=1&action=process&json=1&page_size=12&fields=product_name,brands,nutriments&search_terms='+encodeURIComponent(q)),d=await r.json();OFFR=(d.products||[]).map(offMap).filter(Boolean);
  $('foodl').innerHTML=OFFR.map((f,i)=>foodItem(f,'OFFR',i)).join('')||'<div class="mu" style="margin:10px 0">مفيش نتائج</div>'}catch(e){$('foodl').innerHTML='<div class="mu" style="margin:10px 0">تعذّر الاتصال بالإنترنت</div>'}}
const macroBox=(f,g)=>`<div class="macro">${[['سعرة','k'],['بروتين','p'],['كارب','c'],['دهون','f']].map(([l,k])=>`<div><b>${fmt(fv(f,k,g),'—')}</b><small>${l}</small></div>`).join('')}</div><div class="mu" style="font-size:13px;margin-top:6px">ألياف: ${fmt(fv(f,'fi',g))} جم • سكريات: ${fmt(fv(f,'su',g))} جم</div>`;
const mealNow=()=>{const h=new Date().getHours();return h<11?'فطار':h<17?'غداء':h<21?'عشاء':'سناك'};
function showFood(f){CUR=f;modal(`<div class="mh"><b>${f.n}</b><button class="x" onclick="closeM()">${ic('x')}</button></div><div class="mu" style="margin-bottom:8px">${f.cat||'مضاف'} • القيم لكل 100 جم (تقريبية)</div>${macroBox(f,100)}
<h2>الكمية بالجرام</h2><input id="fg" type="number" inputmode="decimal" value="${f.g0||100}" oninput="fcalc()"><div id="mq" style="margin-top:10px"></div>
<div class="row"><select id="fm">${MEALS.map(m=>`<option ${m===mealNow()?'selected':''}>${m}</option>`).join('')}</select><button class="s" onclick="addFoodCur()">${ic('check')}أضف لوجباتي</button></div>
<div class="row"><button class="g" onclick="favTog()">${ic('star')}${db.fav.some(x=>x.n===f.n)?'إزالة من المفضلة':'مفضلة'}</button><button class="g" onclick="toDraft()">${ic('plus')}للوصفة</button></div>`);fcalc()}
function fcalc(){$('mq').innerHTML='<b>للكمية المختارة:</b>'+macroBox(CUR,+$('fg').value||0)}
const calc=(f,g)=>({k:fv(f,'k',g)||0,p:fv(f,'p',g)||0,c:fv(f,'c',g)||0,f:fv(f,'f',g)||0});
function addFoodCur(){const g=+$('fg').value||0,m=$('fm').value;db.food.push(Object.assign({id:Date.now(),date:today(),meal:m,n:CUR.n,g},calc(CUR,g)));save();closeM();render()}
function favTog(){const i=db.fav.findIndex(x=>x.n===CUR.n);i<0?db.fav.push(Object.assign({},CUR)):db.fav.splice(i,1);save();closeM();render()}
function toDraft(){const g=+$('fg').value||0;db.draft.push(Object.assign({n:CUR.n,g},calc(CUR,g)));save();closeM();go('nut',2)}
function manualOpen(){modal(`<div class="mh"><b>إضافة يدوية</b><button class="x" onclick="closeM()">${ic('x')}</button></div><input id="mn" placeholder="اسم الأكلة"><div class="row"><input id="mk" type="number" placeholder="سعرات"><input id="mp" type="number" placeholder="بروتين جم"></div><div class="row"><input id="mc" type="number" placeholder="كارب جم"><input id="mf" type="number" placeholder="دهون جم"></div><div class="row"><select id="fm">${MEALS.map(m=>`<option ${m===mealNow()?'selected':''}>${m}</option>`).join('')}</select><button class="s" onclick="manualAdd()">${ic('check')}أضف</button></div>`)}
function manualAdd(){const n=$('mn').value.trim()||'وجبة';db.food.push({id:Date.now(),date:today(),meal:$('fm').value,n,g:0,k:+$('mk').value||0,p:+$('mp').value||0,c:+$('mc').value||0,f:+$('mf').value||0});save();closeM();render()}
function nRec(){const D=db.draft,T=k=>D.reduce((a,x)=>a+x[k],0);
 return`<div class="card"><b>منشئ الوصفات</b><div class="mu" style="font-size:13px">أضف مكونات من «الأطعمة» بزر «للوصفة»، وبعدها احفظ أو سجّل الوجبة كاملة.</div>${D.map((x,i)=>`<div class="set"><span>${x.n}<br><small>${x.g} جم • ${Math.round(x.k)} kcal</small></span><button class="x" onclick="db.draft.splice(${i},1);save();render()">${ic('trash')}</button></div>`).join('')||'<div class="mu" style="margin-top:8px">لسه مفيش مكونات</div>'}
${D.length?`<div class="macro" style="margin-top:8px"><div><b>${Math.round(T('k'))}</b><small>سعرة</small></div><div><b>${Math.round(T('p'))}</b><small>بروتين</small></div><div><b>${Math.round(T('c'))}</b><small>كارب</small></div><div><b>${Math.round(T('f'))}</b><small>دهون</small></div></div><input id="rn" placeholder="اسم الوصفة" style="margin-top:8px"><div class="row"><button class="g" onclick="recSave(0)">احفظ كمفضلة</button><button onclick="recSave(1)">سجّل الآن</button></div>`:''}</div>
<h2>وجباتي المفضلة</h2>${db.fav.map((f,i)=>foodItem(f,'db.fav',i)).join('')||'<div class="mu">اضغط «مفضلة» داخل أي طعام لحفظه هنا.</div>'}`}
function recSave(log){const D=db.draft,n=($('rn').value.trim()||'وصفتي'),G=D.reduce((a,x)=>a+x.g,0)||1,s=k=>D.reduce((a,x)=>a+x[k],0),r={n,cat:'وصفتي',k:s('k')*100/G,p:s('p')*100/G,c:s('c')*100/G,f:s('f')*100/G,g0:Math.round(G)};
 if(log)db.food.push({id:Date.now(),date:today(),meal:mealNow(),n,g:Math.round(G),k:s('k'),p:s('p'),c:s('c'),f:s('f')});else db.fav.push(r);db.draft=[];save();render()}
/* باركود */
function scanOpen(){modal(`<div class="mh"><b>مسح الباركود</b><button class="x" onclick="closeM()">${ic('x')}</button></div><video id="vid" class="scan" playsinline muted></video><div class="mu" id="scm" style="margin:8px 0;font-size:13px">وجّه الكاميرا للباركود</div><div class="row"><input id="bcm" inputmode="numeric" placeholder="أو اكتب رقم الباركود"><button class="s" onclick="bcFind($('bcm').value.trim())">${ic('search')}</button></div><div id="bcr"></div>`,stopScan);startScan()}
async function startScan(){const m=$('scm');if(!('BarcodeDetector' in window)||!navigator.mediaDevices){m.textContent='المسح التلقائي غير مدعوم على جهازك — اكتب رقم الباركود يدويًا.';return}
 try{const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}}),v=$('vid');v.srcObject=st;await v.play();const det=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e']});SC={st,run:true};
  (async function loop(){while(SC&&SC.run){try{const r=await det.detect(v);if(r.length){SC.run=false;bcFind(r[0].rawValue);return}}catch(e){}await new Promise(r=>setTimeout(r,300))}})()}catch(e){m.textContent='تعذّر فتح الكاميرا — اكتب الرقم يدويًا.'}}
function stopScan(){if(SC){SC.run=false;SC.st.getTracks().forEach(t=>t.stop());SC=null}}
async function bcFind(code){if(!code)return;const el=$('bcr');el.innerHTML='<div class="mu">جاري البحث عن '+code+'...</div>';
 try{const r=await fetch('https://world.openfoodfacts.org/api/v3/product/'+encodeURIComponent(code)+'.json?fields=product_name,brands,nutriments'),d=await r.json(),f=d.product?offMap(d.product):null;
  if(!f){el.innerHTML='<div class="mu">المنتج غير موجود في Open Food Facts. جرّب الإضافة اليدوية.</div>';return}stopScan();showFood(f)}catch(e){el.innerHTML='<div class="mu">تعذّر الاتصال بالإنترنت</div>'}}

/* التقدم */
function line(cv,pts){const d=devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;cv.width=W*d;cv.height=H*d;const c=cv.getContext('2d');c.scale(d,d);
 const st=getComputedStyle(document.body),ink=st.getPropertyValue('--tx'),mut=st.getPropertyValue('--mu'),acc=st.getPropertyValue('--ac');
 if(!pts.length){c.fillStyle=mut;c.font='14px sans-serif';c.textAlign='center';c.fillText('مفيش بيانات كفاية',W/2,H/2);return}
 const ys=pts.map(p=>p.y),mn=Math.min(...ys),mx=Math.max(...ys),pd=26,rg=(mx-mn)||1,X=i=>pts.length==1?W/2:pd+(W-2*pd)*i/(pts.length-1),Y=v=>H-pd-(H-2*pd)*(v-mn)/rg;
 c.strokeStyle=acc;c.lineWidth=3;c.lineJoin='round';c.beginPath();pts.forEach((p,i)=>i?c.lineTo(X(i),Y(p.y)):c.moveTo(X(i),Y(p.y)));c.stroke();c.fillStyle=ink;c.font='12px sans-serif';c.textAlign='center';
 pts.forEach((p,i)=>{c.beginPath();c.arc(X(i),Y(p.y),4,0,7);c.fill();if(pts.length<=8||i%Math.ceil(pts.length/6)==0)c.fillText(p.y,X(i),Y(p.y)-9)})}
function prog(){const wk=n=>{const d=new Date();d.setDate(d.getDate()-d.getDay()-7*n);return iso(d)},a=wk(0),b=wk(1),W=db.sets.filter(s=>s.date>=a),P=db.sets.filter(s=>s.date>=b&&s.date<a),
 ses=L=>new Set(L.map(s=>s.date)).size,vol=L=>Math.round(L.reduce((t,s)=>t+s.w*s.r,0)),pr={};
 db.sets.forEach(s=>{if(!pr[s.ex]||s.w>pr[s.ex].w||(s.w===pr[s.ex].w&&s.r>pr[s.ex].r))pr[s.ex]=s});
 const prs=Object.values(pr).sort((x,y)=>y.date<x.date?-1:1).slice(0,8),days=[];for(let i=27;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push(iso(d))}
 const have=new Set(db.sets.map(s=>s.date)),exs=[...new Set(db.sets.map(s=>s.ex))],lm=db.meas[db.meas.length-1],pm=db.meas[db.meas.length-2],df=k=>lm&&pm&&lm[k]!=null&&pm[k]!=null?` (${(lm[k]-pm[k]>=0?'+':'')+(lm[k]-pm[k]).toFixed(1)})`:'';
 return`<header class="top"><h1>التقدم</h1></header>
<div class="grid2"><div class="stat"><b>${ses(W)}</b><small>تمارين هذا الأسبوع (الماضي ${ses(P)})</small></div><div class="stat"><b>${vol(W)}</b><small>حجم التمرين كجم (الماضي ${vol(P)})</small></div></div>
<div class="card"><b>الالتزام آخر 28 يوم</b><div class="heat" style="margin-top:10px">${days.map(d=>`<i class="${have.has(d)?'on':''}"></i>`).join('')}</div></div>
<div class="card"><b>تطور القوة</b><select id="pe" onchange="drawProg()" style="margin-top:8px">${exs.map(n=>`<option>${n}</option>`).join('')||'<option>لسه مفيش تمارين</option>'}</select><canvas id="c1" class="ch"></canvas><div class="mu" id="pr" style="font-size:13px"></div></div>
<div class="card"><b>أرقامك القياسية</b>${prs.map(s=>`<div class="set"><span>${s.ex}</span><b>${s.w} كجم × ${s.r}</b></div>`).join('')||'<div class="mu">سجّل تمارينك وهتظهر هنا.</div>'}</div>
<div class="card"><b>وزن الجسم</b><div class="row"><input id="bw" type="number" inputmode="decimal" placeholder="وزنك كجم"><button class="s" onclick="addBody()">${ic('check')}</button></div><canvas id="c2" class="ch"></canvas></div>
<div class="card"><b>قياسات الجسم (سم)</b>${lm?`<div class="mu" style="font-size:13px">آخر قياس: صدر ${lm.chest??'—'}${df('chest')} • وسط ${lm.waist??'—'}${df('waist')} • ذراع ${lm.arm??'—'}${df('arm')} • فخذ ${lm.thigh??'—'}${df('thigh')}</div>`:''}<div class="row"><input id="m1" type="number" placeholder="صدر"><input id="m2" type="number" placeholder="وسط"></div><div class="row"><input id="m3" type="number" placeholder="ذراع"><input id="m4" type="number" placeholder="فخذ"></div><div class="row"><button onclick="addMeas()">حفظ القياسات</button></div></div>
<div class="card"><b>صور التقدم</b><div class="row"><input id="pn" placeholder="ملاحظة (اختياري)"></div><div class="row"><button onclick="$('pf').click()">${ic('camera')}أضف صورة اليوم</button></div><input id="pf" type="file" accept="image/*" hidden onchange="addPhoto(this)"><div id="ph" style="margin-top:10px"></div></div>
<details><summary>سجل التمارين</summary><div>${histHtml()}</div></details>
<details><summary>نسخ احتياطي</summary><div class="row"><button class="g" onclick="exportData()">نسخ البيانات</button><button class="g" onclick="importData()">استرجاع</button></div><div class="mu" style="font-size:13px;margin-top:6px">الصور لا تدخل في النسخ الاحتياطي.</div></details>`}
function histHtml(){const d={};db.sets.forEach(s=>((d[s.date]=d[s.date]||{})[s.ex]=d[s.date][s.ex]||[]).push(s));return Object.keys(d).sort().reverse().slice(0,40).map(k=>`<div style="margin-bottom:10px"><b>${k}</b>${Object.keys(d[k]).map(e=>`<div class="set"><span>${e}</span><small>${d[k][e].map(s=>s.w+'×'+s.r).join('  ')}</small></div>`).join('')}</div>`).join('')||'<span class="mu">مفيش سجل لسه.</span>'}
function progAfter(){drawProg();phRender()}
function drawProg(){const e=$('pe').value,by={};db.sets.filter(s=>s.ex===e).forEach(s=>by[s.date]=Math.max(by[s.date]||0,s.w));line($('c1'),Object.keys(by).sort().map(d=>({y:by[d]})));
 const A=db.sets.filter(s=>s.ex===e);$('pr').textContent=A.length?'أعلى وزن: '+Math.max(...A.map(s=>s.w))+' كجم • أقصى وزن تقديري لمرة واحدة: '+Math.round(Math.max(...A.map(s=>s.w*(1+s.r/30))))+' كجم':'';
 line($('c2'),db.body.slice().sort((a,b)=>a.date<b.date?-1:1).map(b=>({y:b.kg})))}
function addBody(){const v=parseFloat($('bw').value);if(isNaN(v))return;db.body=db.body.filter(b=>b.date!==today());db.body.push({date:today(),kg:v});save();render()}
function addMeas(){const v=i=>$('m'+i).value===''?null:+$('m'+i).value,m={date:today(),chest:v(1),waist:v(2),arm:v(3),thigh:v(4)};if(m.chest==null&&m.waist==null&&m.arm==null&&m.thigh==null)return;db.meas.push(m);save();render()}
const idb=()=>new Promise((a,b)=>{const r=indexedDB.open('gymlog',1);r.onupgradeneeded=()=>r.result.createObjectStore('p',{keyPath:'id'});r.onsuccess=()=>a(r.result);r.onerror=b});
async function pAll(){try{const d=await idb();return await new Promise(r=>{const q=d.transaction('p').objectStore('p').getAll();q.onsuccess=()=>r(q.result);q.onerror=()=>r([])})}catch(e){return[]}}
async function pPut(o){const d=await idb();return new Promise(r=>{const t=d.transaction('p','readwrite');t.objectStore('p').put(o);t.oncomplete=r})}
async function pDel(id){const d=await idb();return new Promise(r=>{const t=d.transaction('p','readwrite');t.objectStore('p').delete(id);t.oncomplete=r})}
function addPhoto(inp){const f=inp.files[0];if(!f)return;const im=new Image();im.onload=async()=>{const s=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);
 await pPut({id:Date.now(),date:today(),note:$('pn').value,img:c.toDataURL('image/jpeg',.75)});inp.value='';phRender()};im.src=URL.createObjectURL(f)}
async function phRender(){const A=(await pAll()).sort((a,b)=>a.id-b.id);window.PH=A;const el=$('ph');if(!el)return;if(!A.length){el.innerHTML='<div class="mu">صوّر نفسك كل شهر وشوف الفرق.</div>';return}
 let h=A.length>1?`<b>قبل وبعد</b><div class="cmp" style="margin-top:6px"><div><img src="${A[0].img}"><small>${A[0].date}</small></div><div><img src="${A[A.length-1].img}"><small>${A[A.length-1].date}</small></div></div>`:'';
 const m={};A.forEach((p,i)=>(m[p.date.slice(0,7)]=m[p.date.slice(0,7)]||[]).push(i));
 h+=Object.keys(m).sort().reverse().map(k=>`<h2>${k}</h2><div class="grid3">${m[k].map(i=>`<img src="${A[i].img}" style="width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:10px" onclick="viewPh(${i})">`).join('')}</div>`).join('');el.innerHTML=h}
function viewPh(i){const p=PH[i];modal(`<img src="${p.img}" style="width:100%;border-radius:12px"><div class="mu" style="margin:8px 0">${p.date} ${p.note||''}</div><div class="row"><button class="g" onclick="closeM()">إغلاق</button><button class="g" onclick="if(confirm('حذف الصورة؟'))pDel(${p.id}).then(()=>{closeM();phRender()})">حذف</button></div>`)}
function exportData(){const t=JSON.stringify(db);navigator.clipboard?navigator.clipboard.writeText(t).then(()=>alert('اتنسخت البيانات'),()=>prompt('انسخ:',t)):prompt('انسخ:',t)}
function importData(){const t=prompt('الصق النسخة الاحتياطية هنا');if(!t)return;try{db=Object.assign(DEF(),JSON.parse(t));save();render();alert('تم الاسترجاع')}catch(e){alert('البيانات غير صالحة')}}

/* تعلّم */
function learn(){return`<header class="top"><h1>تعلّم</h1></header><div class="mu" style="font-size:13px;margin-bottom:10px">معلومات عامة للتوعية وليست بديلًا عن استشارة طبيب أو مدرب مختص.</div>${LEARN.map(x=>`<details><summary>${x[0]}</summary><div>${x[1]}</div></details>`).join('')}`}
const VIEW={home,work,nut,prog,learn};
render();
