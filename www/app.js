const $=id=>document.getElementById(id),ic=n=>`<svg class="i"><use href="#i-${n}"/></svg>`;
const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10),today=()=>iso(new Date());
const KEY='gymlog.v3',MEALS=['فطار','غداء','عشاء','سناك'],BY=new Map(EXS.map(e=>[e.n,e]));
const DEF=()=>({sets:[],body:[],meas:[],food:[],fav:[],draft:[],supp:{},xs:[],water:{},routines:[],goals:{kcal:2500,p:150,c:280,f:70,w:3000},plan:null});
let db=load(),tab='home',wseg=0,nseg=0,gf='الكل',lvf=0,eqf='all',lq='',dr=null,AB=null,curEx='',V=null,MC=null;
function load(){let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 if(!o){try{const v=JSON.parse(localStorage.getItem('gymlog.v2'));if(v)o={sets:v.sets,body:v.body,supp:v.supp,xs:v.xs,water:v.water,routines:v.routines,food:(v.food||[]).map(x=>({id:x.id,date:x.date,meal:'سناك',n:x.n,g:0,k:x.k,p:x.p,c:0,f:0}))}}catch(e){}}
 const d=Object.assign(DEF(),o||{});d.goals=Object.assign(DEF().goals,d.goals||{});return d}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}}
function go(t,s){tab=t;if(s!==undefined){if(t==='work')wseg=s;if(t==='nut')nseg=s}scrollTo(0,0);render()}
const seg=(a,c,fn)=>`<div class="seg">${a.map((x,i)=>`<button class="${i==c?'on':''}" onclick="${fn}(${i})">${x}</button>`).join('')}</div>`;
function modal(h,c){$('mb').innerHTML=h;MC=c||null;$('modal').style.display='flex'}
function closeM(){$('modal').style.display='none';if(V){V.stop();V=null}if(MC){MC();MC=null}}
function render(){$('view').innerHTML=VIEW[tab]();document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
 if(tab==='home')lastInfo();if(tab==='work'){wseg?(AB&&abRender()):libList()}if(tab==='nut'&&nseg===1)foodList();if(tab==='prog')progAfter()}

/* الرئيسية */
function streak(){const d=new Set(db.sets.map(s=>s.date));let n=0,t=new Date();if(!d.has(today()))t.setDate(t.getDate()-1);while(d.has(iso(t))){n++;t.setDate(t.getDate()-1)}return n}
const ring=(v,m,l,u)=>{const q=Math.min(1,v/(m||1)),C=2*Math.PI*30;return`<div class="rg"><svg viewBox="0 0 72 72"><circle cx="36" cy="36" r="30" class="bg"/><circle cx="36" cy="36" r="30" class="fg" stroke-dasharray="${q*C} ${C}" transform="rotate(-90 36 36)"/></svg><b>${Math.round(v)}</b><small>${l}</small><em>من ${m} ${u}</em></div>`};
const tile=(i,l,f)=>`<button class="tile" onclick="${f}">${ic(i)}${l}</button>`;
function home(){const t=today(),F=db.food.filter(x=>x.date===t),sm=k=>F.reduce((a,x)=>a+(+x[k]||0),0),g=db.goals,sk=streak(),gr={};
 db.sets.filter(s=>s.date===t).forEach(s=>(gr[s.ex]=gr[s.ex]||[]).push(s));
 return`<header class="top"><div class="brand"><span class="logo">${ic('dumbbell')}</span><div><h1>جيم لوج</h1><p>${new Date().toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})}</p></div></div><div class="pill">${ic('flame')}${sk}</div></header>
${sk>=3?`<div class="note">${ic('zap')}<span>${sk} أيام تمرين متتالية — خد يوم راحة عشان عضلاتك تستشفي.</span></div>`:''}
<div class="card rings">${ring(sm('k'),g.kcal,'سعرات','kcal')}${ring(sm('p'),g.p,'بروتين','جم')}${ring(db.water[t]||0,g.w,'مياه','مل')}</div>
<div class="grid2">${tile('scan','مسح باركود','scanOpen()')}${tile('food','أضف وجبة',"go('nut',1)")}${tile('drop','+ كوب مياه','water(250)')}${tile('list','جدولي',"go('work',1)")}</div>
${db.plan?`<div class="card"><div style="display:flex;justify-content:space-between"><b>${db.plan.t}</b><button class="x" onclick="db.plan=null;save();render()">${ic('x')}</button></div><div class="chips wrap" style="margin-top:8px">${db.plan.ex.map((n,i)=>`<span class="chip ${gr[n]?'on':''}" onclick="pickPlan(${i})">${n}</span>`).join('')}</div></div>`:''}
<div class="card"><b>سجّل مجموعة</b><input id="ex" list="exl" placeholder="اسم التمرين" value="${curEx}" oninput="curEx=this.value;lastInfo()" style="margin-top:8px"><datalist id="exl">${EXS.map(e=>`<option value="${e.n}">`).join('')}</datalist><div class="mu" id="last" style="font-size:13px;margin-top:4px"></div>
<div class="row"><input id="w" type="number" inputmode="decimal" placeholder="الوزن كجم (0 لوزن الجسم)"><input id="r" type="number" inputmode="numeric" placeholder="التكرارات"></div>
<div class="row"><select id="rs"><option value="60">راحة 60 ث</option><option value="90" selected>راحة 90 ث</option><option value="120">راحة 2 د</option><option value="180">راحة 3 د</option><option value="0">بدون مؤقت</option></select><button class="s" onclick="addSet()">${ic('check')}سجّل</button></div></div>
${Object.keys(gr).map(k=>`<div class="card"><b>${k}</b>${gr[k].map((s,i)=>`<div class="set"><span>مجموعة ${i+1}: ${s.w} كجم × ${s.r}</span><button class="x" onclick="delSet(${s.id})">${ic('trash')}</button></div>`).join('')}</div>`).join('')}`}
function pickPlan(i){curEx=db.plan.ex[i];render();$('w').focus()}
function addSet(){const ex=$('ex').value.trim(),w=parseFloat($('w').value),r=parseInt($('r').value);if(!ex||isNaN(w)||isNaN(r)){alert('اكتب التمرين والوزن والتكرارات');return}
 const s=+$('rs').value;db.sets.push({id:Date.now(),date:today(),ex,w,r});save();curEx=ex;render();if(s)startRest(s)}
function delSet(id){db.sets=db.sets.filter(s=>s.id!==id);save();render()}
function lastInfo(){const el=$('last');if(!el)return;const ex=$('ex').value.trim(),p=db.sets.filter(s=>s.ex===ex&&s.date<today());
 el.textContent=p.length?'آخر مرة ('+p[p.length-1].date+'): '+p.filter(s=>s.date===p[p.length-1].date).map(s=>s.w+'×'+s.r).join('  '):''}
let tI=null,tE=0;
function startRest(s){tE=Date.now()+s*1000;$('rest').style.display='flex';clearInterval(tI);tick();tI=setInterval(tick,250)}
function tick(){const l=Math.max(0,Math.ceil((tE-Date.now())/1000));$('rt').textContent=Math.floor(l/60)+':'+String(l%60).padStart(2,'0');if(l<=0){try{navigator.vibrate&&navigator.vibrate([300,150,300])}catch(e){}stopRest()}}
function stopRest(){clearInterval(tI);$('rest').style.display='none'}

/* التمارين */
function work(){return`<header class="top"><h1>التمارين</h1><span class="mu" id="cnt"></span></header>${seg(['المكتبة','جداولي'],wseg,'setW')}${wseg?rts():lib()}`}
function setW(i){wseg=i;render()}
function lib(){return`<input id="q" placeholder="ابحث عن تمرين..." value="${lq}" oninput="lq=this.value;libList()" style="margin-bottom:8px"><div class="chips">${GROUPS.map(g=>`<span class="chip ${g===gf?'on':''}" onclick="gf='${g}';render()">${g}</span>`).join('')}</div>
<div class="row" style="margin:0 0 10px"><select onchange="eqf=this.value;libList()"><option value="all">كل الأجهزة</option><option value="home" ${eqf==='home'?'selected':''}>منزلي</option>${Object.keys(EQ).map(k=>`<option value="${k}" ${eqf===k?'selected':''}>${EQ[k]}</option>`).join('')}</select><select onchange="lvf=+this.value;libList()"><option value="0">كل المستويات</option>${[1,2,3].map(l=>`<option value="${l}" ${lvf===l?'selected':''}>${LV[l]}</option>`).join('')}</select></div><div id="libl"></div>`}
function libList(){const q=lq.trim(),L=EXS.filter(e=>(!q||e.n.includes(q))&&(gf==='الكل'||GRP[e.pri]===gf)&&(!lvf||e.lv===lvf)&&(eqf==='all'||(eqf==='home'?HOME.includes(e.eq):e.eq===eqf)));
 $('libl').innerHTML=L.map(e=>`<div class="item" onclick="showEx(${e.id})"><div class="ico">${ic(e.pri==='full'?'zap':'dumbbell')}</div><div class="tx"><b>${e.n}</b><span>${G[e.pri]}${e.sec.length?' • '+e.sec.map(s=>G[s]).join('، '):''}</span></div><div class="tags"><i>${EQ[e.eq]}</i><i class="l${e.lv}">${LV[e.lv]}</i></div></div>`).join('')||'<div class="mu">مفيش نتائج</div>';$('cnt').textContent=L.length+' تمرين'}
function showEx(id){const e=EXS[id],d=PT[e.pt],seen=new Set([e.eq]),alts=[];
 EXS.filter(x=>x.id!==id&&x.pri===e.pri).sort((a,b)=>HOME.includes(b.eq)-HOME.includes(a.eq)).forEach(x=>{if(!seen.has(x.eq)&&alts.length<4){seen.add(x.eq);alts.push(x)}});
 modal(`<div class="mh"><b>${e.n}</b><button class="x" onclick="closeM()">${ic('x')}</button></div><div class="mu" style="margin:-6px 0 10px">${GRP[e.pri]} • ${EQ[e.eq]} • ${LV[e.lv]} • ${d.n}</div>
<canvas id="v3" class="v3"></canvas><div class="row"><button class="g" id="pp" onclick="vTog()">${ic('pause')}إيقاف</button><button class="g" onclick="vSlow(this)">${ic('play')}بطيء</button><button class="g" onclick="V.reset()">${ic('rotate')}إعادة</button></div>
<div class="mu" style="font-size:12px;margin-top:6px">اسحب بإصبعك على المجسم لتدويره</div>
<div class="leg"><span style="--c:#FF4D6D">أساسية: ${G[e.pri]}</span>${e.sec.length?`<span style="--c:#FFB020">ثانوية: ${e.sec.map(s=>G[s]).join('، ')}</span>`:''}</div>
<h2>طريقة الأداء</h2><ol>${d.steps.map(s=>`<li>${s}</li>`).join('')}</ol><h2>أخطاء شائعة</h2><ul class="m">${d.mist.map(s=>`<li>${s}</li>`).join('')}</ul>
${alts.length?`<h2>بدائل لو الجهاز مش موجود</h2><div class="chips wrap">${alts.map(x=>`<span class="chip" onclick="closeM();showEx(${x.id})">${x.n} (${EQ[x.eq]})</span>`).join('')}</div>`:''}
<div class="row" style="margin-top:14px"><a style="text-decoration:none" target="_blank" href="https://www.youtube.com/results?search_query=${encodeURIComponent(e.n+' exercise form')}"><button class="g">${ic('video')}فيديو الشرح</button></a><button onclick="closeM();curEx='${e.n.replace(/'/g,'')}';go('home')">${ic('check')}سجّل الآن</button></div>`);
 V=Viewer($('v3'),e.pt,[e.pri],e.sec);V.start()}
function vTog(){const p=V.toggle();$('pp').innerHTML=ic(p?'play':'pause')+(p?'تشغيل':'إيقاف')}
function vSlow(b){const s=V.slow();b.innerHTML=ic('play')+(s<1?'عادي':'بطيء')}

/* الجداول */
const PRE=[{n:'دفع / سحب / أرجل (6 أيام)',d:[['دفع',['بنش برس بار','بنش مائل دمبل','ضغط أكتاف دمبل','رفرفة جانبي دمبل','ترايسبس بوش داون']],['سحب',['ديدلفت','سحب علوي','تجديف دمبل','باي بار','هامر كيرل']],['أرجل',['سكوات بار','ليج برس','رومانيان ديدلفت','ليج كيرل راقد','رفع سمانة واقف']]]},
{n:'علوي / سفلي (4 أيام)',d:[['علوي',['بنش برس بار','تجديف بار','ضغط أكتاف دمبل','سحب علوي','باي دمبل','ترايسبس بوش داون']],['سفلي',['سكوات بار','رومانيان ديدلفت','ليج برس','ليج كيرل جالس','رفع سمانة جالس','كرانش']]]},
{n:'جسم كامل (3 أيام)',d:[['يوم أ',['سكوات بار','بنش برس بار','تجديف دمبل','بلانك']],['يوم ب',['ديدلفت','ضغط أكتاف دمبل','سحب علوي','كرانش']],['يوم ج',['ليج برس','بنش مائل دمبل','تجديف بار','باي دمبل','ترايسبس بوش داون']]]},
{n:'منزلي بدون أدوات (3 أيام)',d:[['صدر وذراع',['ضغط (Push-up)','ضغط مائل (يدين مرتفعتين)','ضغط دايموند','ديبس على كرسي']],['أرجل وبطن',['سكوات وزن الجسم','لانجز وزن الجسم','جلوت بريدج','رفع سمانة وزن الجسم','بلانك','رفع أرجل']],['جسم كامل وكارديو',['بيربي','ماونتن كلايمبرز','جامبينج جاكس','هاي نيز','كرانش']]]}];
const allR=()=>PRE.map(r=>Object.assign({pre:1},r)).concat(db.routines);
function rts(){return`<div class="grid2"><button class="tile" onclick="abStart0()">${ic('zap')}جدول تلقائي ذكي</button><button class="tile" onclick="drNew()">${ic('plus')}جدول يدوي</button></div><div id="ab"></div><div id="ed">${drHtml()}</div>
${allR().map((r,ri)=>`<div class="card"><b>${r.n}</b>${r.note?`<div class="mu" style="font-size:13px">${r.note}</div>`:''}${r.d.map((d,di)=>`<div style="margin-top:12px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:14px">${d[0]}</b><button class="g" style="width:auto;padding:6px 12px;font-size:13px" onclick="startDay(${ri},${di})">ابدأ اليوم</button></div><div class="chips wrap" style="margin-top:6px">${d[1].map(n=>BY.has(n)?`<span class="chip" onclick="showEx(${BY.get(n).id})">${n}</span>`:`<span class="chip">${n}</span>`).join('')}</div></div>`).join('')}${r.pre?'':`<button class="x" onclick="delR(${ri-PRE.length})">${ic('trash')} حذف الجدول</button>`}</div>`).join('')}`}
function startDay(ri,di){const r=allR()[ri];db.plan={t:r.n+' — '+r.d[di][0],ex:r.d[di][1]};save();go('home')}
function delR(i){if(confirm('حذف الجدول؟')){db.routines.splice(i,1);save();render()}}
function drNew(){dr={n:'',d:[['',[]]]};AB=null;render()}
const exOpts=Object.keys(GRP).filter((k,i,a)=>a.findIndex(x=>GRP[x]===GRP[k])===i).map(k=>`<optgroup label="${GRP[k]}">${EXS.filter(e=>GRP[e.pri]===GRP[k]).map(e=>`<option>${e.n}</option>`).join('')}</optgroup>`).join('');
function drHtml(){if(!dr)return'';return`<div class="card"><b>جدول جديد</b><input placeholder="اسم الجدول" value="${dr.n}" oninput="dr.n=this.value" style="margin-top:8px">${dr.d.map((d,i)=>`<div style="margin-top:12px"><input placeholder="اسم اليوم (مثال: صدر)" value="${d[0]}" oninput="dr.d[${i}][0]=this.value"><div class="chips wrap" style="margin-top:6px">${d[1].map((n,j)=>`<span class="chip" onclick="dr.d[${i}][1].splice(${j},1);render()">${n} ×</span>`).join('')}</div><div class="row"><select id="ds${i}">${exOpts}</select><button class="s" onclick="dr.d[${i}][1].push($('ds${i}').value);render()">${ic('plus')}</button></div></div>`).join('')}<div class="row"><button class="g" onclick="dr.d.push(['',[]]);render()">+ يوم</button><button onclick="drSave()">حفظ</button></div></div>`}
function drSave(){if(!dr.n.trim()||!dr.d.some(d=>d[1].length)){alert('اكتب اسم الجدول وأضف تمارين');return}dr.d=dr.d.filter(d=>d[1].length).map((d,i)=>[d[0]||'يوم '+(i+1),d[1]]);db.routines.push(dr);dr=null;save();render()}

/* الجدول التلقائي */
const U=[['chest',2],['back',2],['shoulders',1],['biceps',1],['triceps',1]],LW=[['quads',2],['hams',1],['glutes',1],['calves',1],['abs',1]],PU=[['chest',2],['shoulders',2],['triceps',2]],PL=[['back',3],['biceps',2]],LG=[['quads',2],['hams',1],['glutes',1],['calves',1]],AR=[['biceps',2],['triceps',2],['forearms',1],['abs',2]];
const SPL={3:[['جسم كامل أ',[['chest',1],['back',1],['quads',1],['shoulders',1],['abs',1]]],['جسم كامل ب',[['back',1],['chest',1],['hams',1],['biceps',1],['triceps',1]]],['جسم كامل ج',[['quads',1],['back',1],['shoulders',1],['glutes',1],['abs',1]]]],4:[['علوي أ',U],['سفلي أ',LW],['علوي ب',U],['سفلي ب',LW]],5:[['دفع',PU],['سحب',PL],['أرجل',LG],['علوي',U],['ذراع وبطن',AR]],6:[['دفع أ',PU],['سحب أ',PL],['أرجل أ',LG],['دفع ب',PU],['سحب ب',PL],['أرجل ب',LG]]};
function abStart0(){dr=null;AB={stage:'setup',days:4,level:2};render()}
function abRender(){const el=$('ab');if(!el||!AB)return;let h='';
 if(AB.stage==='setup')h=`<div class="card"><b>جدول تلقائي</b><div class="mu" style="font-size:13px">اختار أيامك ومستواك، وبعدها هسألك عن الأجهزة المتاحة بالجيم (كل جهاز مرة واحدة بس).</div><h2>كام يوم في الأسبوع؟</h2><div class="chips">${[3,4,5,6].map(n=>`<span class="chip ${AB.days===n?'on':''}" onclick="AB.days=${n};abRender()">${n} أيام</span>`).join('')}</div><h2>مستواك</h2><div class="chips">${[1,2,3].map(n=>`<span class="chip ${AB.level===n?'on':''}" onclick="AB.level=${n};abRender()">${LV[n]}</span>`).join('')}</div><div class="row"><button class="g" onclick="AB=null;render()">إلغاء</button><button onclick="abGo()">ابدأ</button></div></div>`;
 else if(AB.stage==='ask'){const e=AB.ask,s=AB.sl[AB.i];h=`<div class="card"><small class="mu">سؤال ${AB.qn+1} — لتمارين ${G[s.m]}</small><div class="q">هل عندك «${EQ[e.eq]}» في الجيم؟</div><div class="mu" style="text-align:center;font-size:13px">علشان نضيف: ${e.n}</div><div class="row"><button class="g" onclick="abAns(false)">مش موجود</button><button onclick="abAns(true)">موجود</button></div></div>`}
 else if(AB.stage==='done'){const days=SPL[AB.days].map((d,i)=>[d[0],AB.sl.filter(s=>s.di===i).flatMap(s=>s.got)]),miss=[...new Set(AB.sl.filter(s=>s.got.length<s.n).map(s=>G[s.m]))];
  h=`<div class="card"><b>جدولك جاهز (${AB.days} أيام)</b>${days.map(d=>`<div style="margin-top:10px"><b style="font-size:14px">${d[0]}</b><div class="chips wrap" style="margin-top:6px">${d[1].map(n=>`<span class="chip" onclick="showEx(${BY.get(n).id})">${n}</span>`).join('')}</div></div>`).join('')}${miss.length?`<div class="note" style="margin-top:10px">${ic('zap')}<span>مفيش تمارين كفاية لـ ${miss.join('، ')} بالأجهزة المتاحة. ممكن تضيف دمبل أو بار وتعيد الجدول.</span></div>`:''}<div class="mu" style="font-size:13px;margin-top:8px">الحجم المقترح: 3–4 مجموعات × 8–12 تكرار، راحة 60–90 ثانية.</div><div class="row"><button class="g" onclick="abStart0()">إعادة</button><button onclick="abSave()">حفظ الجدول</button></div></div>`}
 el.innerHTML=h}
function abGo(){AB.sl=[];SPL[AB.days].forEach((d,di)=>d[1].forEach(([m,n])=>AB.sl.push({di,m,n,got:[]})));AB.eq={none:true};AB.used=new Set();AB.i=0;AB.qn=0;abStep()}
function abStep(){while(AB.i<AB.sl.length){const s=AB.sl[AB.i];
  if(s.got.length>=s.n){AB.i++;continue}
  if(!s.c){s.c=EXS.filter(e=>e.pri===s.m&&e.lv<=AB.level);s.fb=s.c.filter(e=>e.eq==='db'||e.eq==='none');s.ph=0;s.ci=0}
  const list=s.ph?s.fb:s.c;
  if(s.ci>=list.length){if(!s.ph){s.ph=1;s.ci=0;continue}AB.i++;continue}
  const e=list[s.ci];
  if(AB.used.has(e.n)){s.ci++;continue}
  if(AB.eq[e.eq]===undefined){AB.ask=e;AB.stage='ask';return abRender()}
  s.ci++;if(AB.eq[e.eq]){s.got.push(e.n);AB.used.add(e.n)}}
 AB.stage='done';abRender()}
function abAns(v){AB.eq[AB.ask.eq]=v;AB.qn++;abStep()}
function abSave(){const d=SPL[AB.days].map((x,i)=>[x[0],AB.sl.filter(s=>s.di===i).flatMap(s=>s.got)]).filter(x=>x[1].length);
 db.routines.push({n:'جدولي الذكي ('+AB.days+' أيام — '+LV[AB.level]+')',note:'3–4 مجموعات × 8–12 تكرار، راحة 60–90 ث',d});save();AB=null;render()}
