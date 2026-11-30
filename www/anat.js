function build(P,bench){
 const rd=Math.PI/180,C=Math.cos,Sn=Math.sin,T=P.T*rd,up=[0,C(T),Sn(T)],nf=[0,-Sn(T),C(T)];
 const ad=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],nrm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
 const O=[0,0,0],mid=ad(O,up,.3),nb=ad(O,up,.6),hd=ad(nb,up,.22),S=[],sg=(a,b,r,tags)=>S.push({a,b,r,tags});
 sg(O,mid,.1,['abs']);sg(ad(mid,nf,-.07),ad(nb,nf,-.07),.11,['back']);sg(ad(mid,nf,.03),ad(nb,nf,.03),.12,['chest']);sg(hd,hd,.1,[]);sg(ad(O,nf,-.08),ad(O,nf,-.08),.1,['glutes']);
 for(const s of[1,-1]){
  const sh=[s*.2,nb[1],nb[2]],sa=s>0?P.S:P.S2,la=s>0?P.H:P.H2,lk=s>0?P.K:P.K2,A=P.A*rd;
  let a=sa*rd,v=[0,-C(a),Sn(a)];const u=nrm([s*Sn(A)*Math.abs(v[1]),v[1]*C(A),v[2]]),el=ad(sh,u,.3);
  const th=(sa+P.E)*rd,w=[0,-C(th),Sn(th)],fx=s*Sn(A)*Math.max(0,-w[1])*(1-Math.min(P.E,180)/180),wr=ad(el,nrm([fx,w[1],w[2]]),.28);
  sg(sh,sh,.075,['shoulders']);sg(sh,el,.052,['biceps','triceps']);sg(el,wr,.042,['forearms']);sg(wr,wr,.045,['forearms']);
  const hp=[s*.1,0,0],LA=P.LA*rd,h=la*rd,tv=[0,-C(h),Sn(h)],tu=nrm([s*Sn(LA)*Math.abs(tv[1]),tv[1]*C(LA),tv[2]]),kn=ad(hp,tu,.44);
  const q=(la-lk)*rd,sv=[0,-C(q),Sn(q)],su=nrm([s*Sn(LA)*Math.abs(sv[1]),sv[1]*C(LA),sv[2]]),an=ad(kn,su,.44),fa=q-P.F*rd,toe=ad(an,[0,Sn(fa),C(fa)],.17);
  sg(hp,kn,.082,['quads','hams']);sg(kn,an,.062,['calves']);sg(an,toe,.04,['calves']);
 }
 const R=P.R*rd,tr=q=>[q[0],q[1]*C(R)-q[2]*Sn(R),q[1]*Sn(R)+q[2]*C(R)];
 S.forEach(s=>{s.a=tr(s.a);s.b=tr(s.b)});
 const lying=P.R<-45,src=lying&&bench?S.filter(s=>s.tags.includes('calves')):S;let g=1e9;
 src.forEach(s=>{g=Math.min(g,s.a[1]-s.r,s.b[1]-s.r)});S.forEach(s=>{s.a[1]-=g;s.b[1]-=g});
 return{S,lying};
}
function mixPose(poses,t){const k=(1-Math.cos(t*2*Math.PI))/2,A=poses[0],B=poses[1],o={};for(const key in A)o[key]=A[key]+(B[key]-A[key])*k;return o}
function Viewer(cv,pt,pri,sec){
 const def=PT[pt],ctx=cv.getContext('2d');let yaw=.7,pitch=.15,t=0,speed=1,paused=false,raf=0,last=0,dx=null,dy=0;
 const dark=matchMedia('(prefers-color-scheme: dark)').matches,BASE=dark?'#5F6D86':'#A5B0C2',FLOOR=dark?'#1C2330':'#E1E6EE',PRI='#FF4D6D',SEC='#FFB020';
 let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
 for(let i=0;i<12;i++){build(mixPose(def.poses,i/12),def.bench).S.forEach(s=>[s.a,s.b].forEach(q=>{for(let j=0;j<3;j++){mn[j]=Math.min(mn[j],q[j]);mx[j]=Math.max(mx[j],q[j])}}))}
 const ce=[0,1,2].map(j=>(mn[j]+mx[j])/2),rad=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2])/2+.2;
 function size(){const d=devicePixelRatio||1;cv.width=cv.clientWidth*d;cv.height=cv.clientHeight*d;ctx.setTransform(d,0,0,d,0,0)}
 function proj(q){const x=q[0]-ce[0],y=q[1]-ce[1],z=q[2]-ce[2],c=Math.cos(yaw),s=Math.sin(yaw),x1=x*c+z*s,z1=-x*s+z*c,cp=Math.cos(pitch),sp=Math.sin(pitch),y2=y*cp-z1*sp,z2=y*sp+z1*cp,W=cv.clientWidth,H=cv.clientHeight,sc=Math.min(W,H)*.44/rad,d=rad*4,f=d/(d+z2);return{x:W/2+x1*sc*f,y:H*.5-y2*sc*f,z:z2,k:sc*f}}
 function draw(now){
  if(!cv.isConnected){return}
  const dt=Math.min(.05,(now-last)/1000||0);last=now;if(!paused)t=(t+dt*speed/2.6)%1;
  const W=cv.clientWidth,H=cv.clientHeight;ctx.clearRect(0,0,W,H);
  const fr=build(mixPose(def.poses,t),def.bench);
  ctx.fillStyle=FLOOR;ctx.beginPath();for(let i=0;i<24;i++){const a=i/24*6.2832,q=proj([ce[0]+Math.cos(a)*rad*1.3,0,ce[2]+Math.sin(a)*rad*1.3]);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)}ctx.fill();
  const L=fr.S.map(s=>({a:proj(s.a),b:proj(s.b),r:s.r,tags:s.tags}));
  if(def.bench&&fr.lying){const tor=fr.S.filter(s=>s.tags.includes('back'))[0],by=Math.min(tor.a[1],tor.b[1])-.18,zs=fr.S.filter(s=>s.tags.includes('abs')||s.tags.includes('back')).flatMap(s=>[s.a[2],s.b[2]]),a=proj([0,by,Math.min.apply(0,zs)-.25]),b=proj([0,by,Math.max.apply(0,zs)+.1]);L.push({a,b,r:.07,tags:['bench']})}
  L.sort((p1,p2)=>(p2.a.z+p2.b.z)-(p1.a.z+p1.b.z));
  const pulse=.78+.22*Math.sin(now/180);ctx.lineCap='round';
  L.forEach(s=>{let col=s.tags[0]==='bench'?(dark?'#3A4254':'#C3CBD8'):BASE,al=1;
   const isP=pri.includes('full')||s.tags.some(x=>pri.includes(x)),isS=!isP&&s.tags.some(x=>sec.includes(x));
   if(isP){col=PRI;al=pulse}else if(isS){col=SEC;al=.9}
   ctx.globalAlpha=al;ctx.strokeStyle=col;ctx.lineWidth=Math.max(2,s.r*2*(s.a.k+s.b.k)/2);ctx.beginPath();ctx.moveTo(s.a.x,s.a.y);ctx.lineTo(s.b.x,s.b.y);ctx.stroke()});
  ctx.globalAlpha=1;raf=requestAnimationFrame(draw)}
 cv.addEventListener('pointerdown',e=>{dx=e.clientX;dy=e.clientY;cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(dx===null)return;yaw+=(e.clientX-dx)*.012;pitch=Math.max(-.2,Math.min(.9,pitch+(e.clientY-dy)*.006));dx=e.clientX;dy=e.clientY});
 const up=()=>{dx=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 return{start(){size();last=performance.now();raf=requestAnimationFrame(draw)},stop(){cancelAnimationFrame(raf)},toggle(){paused=!paused;return paused},slow(){speed=speed===1?.4:1;return speed},reset(){yaw=.7;pitch=.15}};
}
if(typeof module!=='undefined')module.exports={build,mixPose};
