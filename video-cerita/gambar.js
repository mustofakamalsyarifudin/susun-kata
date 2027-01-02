// Semua gambar dibuat dengan kode (canvas 2D). frame(t) menggambar satu detik tertentu.
const W=1080,H=1920,OUT='#3a2036',LW=.74;let c,TL,S={};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,p)=>a+(b-a)*p,ease=x=>{x=cl(x);return x*x*(3-2*x)};
const back=x=>{x=cl(x);const k=1.9;return 1+(k+1)*(x-1)**3+k*(x-1)**2};
function P(d,fill,lw=9,st=OUT){const p=typeof d==='string'?new Path2D(d):d;if(fill){c.fillStyle=fill;c.fill(p)}if(lw){c.lineWidth=lw>20?lw:lw*LW;c.strokeStyle=st;c.stroke(p)}return p}
function R(x,y,w,h,f,r=0,lw=9){const p=new Path2D();p.roundRect(x,y,w,h,r);return P(p,f,lw)}
function E(x,y,a,b,f,lw=9,rot=0){const p=new Path2D();p.ellipse(x,y,a,b,rot,0,7);return P(p,f,lw)}
function L(d,lw,st=OUT){P(d,null,lw,st)}
function at(x,y,s,f,rot=0,sy=s){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,sy);f();c.restore()}
function shade(p,f){c.save();c.clip(p);f();c.restore()}
function T(s,x,y,z,f,o){c.font=`800 ${z}px Baloo`;c.textAlign='center';c.textBaseline='middle';if(o){c.lineWidth=o;c.strokeStyle=OUT;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y)}
function lin(x0,y0,x1,y1,...s){const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((k,i)=>g.addColorStop(i/(s.length-1),k));return g}
let DOT;function titik(f){if(!DOT){const k=document.createElement('canvas');k.width=k.height=18;const x=k.getContext('2d');x.fillStyle='rgba(70,20,70,.24)';for(const[a,b]of[[4.5,4.5],[13.5,13.5]]){x.beginPath();x.arc(a,b,3.7,0,7);x.fill()}DOT=c.createPattern(k,'repeat')}c.fillStyle=DOT;f()}
const TOK={
 bayu:{skin:'#e9b386',baju:'#8a5a34',kerah:'#6d4326',celana:'#2c3550',dalam:'#f7f3ea',dasi:'#e2483d',hair:'#241a1c'},
 dir:{skin:'#d9a077',baju:'#8a5a34',kerah:'#6d4326',celana:'#33302f',dalam:'#f7f3ea',dasi:'#2f6fb5',hair:'#a9abb5'},
 rini:{skin:'#f1c39b',baju:'#f0ece4',kerah:'#d8d2c6',celana:'#3c3a5c',hair:'#1f9c97'},
 satpam:{skin:'#c58a5e',baju:'#f3f4f7',kerah:'#d5d8e2',celana:'#1d2740',hair:'#1c1820'},
 darman:{skin:'#e0a878',baju:'#f2a65a',kerah:'#d9823a',celana:'#4a5a3a',hair:'#4a3a3a'},
 supir:{skin:'#b97a50',baju:'#e9724c',kerah:'#c9573a',celana:'#5a6b8c',hair:'#f1efe9'},
 dodi:{skin:'#dfa678',baju:'#8a5a34',kerah:'#6d4326',celana:'#c93a3a',dalam:'#fff',dasi:'#e2483d',hair:'#5a3a2a',panjang:1},
 mak:{skin:'#cf9468',baju:'#4f9a7a',kerah:'#3b7a60',celana:'#7a4a30',dalam:'#f7f3ea',dasi:'#e9c46a',hair:'#c9c6cf'},
 kaus:{skin:'#e9b386',baju:'#fbfaf5',kerah:'#e4dfd2',celana:'#2c3550',hair:'#241a1c'}};
// tokoh; (0,0)=leher. o: mulut 0..1, mood, look[x,y], tangan kiri/kanan [x,y], t
function lengan(sx,sy,hx,hy,k,bend){const mx=(sx+hx)/2+bend,my=(sy+hy)/2+30,d=`M${sx} ${sy}Q${mx} ${my} ${hx} ${hy}`;c.lineCap='round';
 const a=Math.atan2(hy-my,hx-mx);if(k.panjang){const X=hx+Math.cos(a)*44,Y=hy+Math.sin(a)*44,e=`M${sx} ${sy}Q${mx} ${my} ${hx} ${hy}L${X} ${Y}`;L(e,82);L(e,68,k.baju);at(X,Y,1,()=>R(-6,-37,26,74,k.kerah,9,8),a);return}
 at(hx+Math.cos(a)*32,hy+Math.sin(a)*32,1,()=>{E(4,bend<0?-22:22,20,12,k.skin,9,bend<0?-.5:.5);R(-24,-27,58,54,k.skin,24,9);kotak(-16,-19,28,38,k.skin)},a);
 L(d,70);L(d,58,k.baju);L(`M${hx-Math.cos(a)*2} ${hy-Math.sin(a)*2}L${hx} ${hy}`,58,k.kerah)}
// bentuk kepala tiap tokoh berbeda: kotak membulat, rahang lebar, lonjong, buah pir
const KPL={bayu:'M-120-172Q0-190 120-172Q182-160 180-60L172 70Q160 172 60 176L-60 176Q-160 172-172 70L-180-60Q-182-160-120-172Z',
 satpam:'M-110-165Q0-180 110-165Q160-150 166-60L196 70Q204 176 90 180L-90 180Q-204 176-196 70L-166-60Q-160-150-110-165Z',
 dir:'M-100-190Q0-208 100-190Q160-172 160-80L156 100Q140 196 40 206L-40 206Q-140 196-156 100L-160-80Q-160-172-100-190Z',
 darman:'M0-205Q110-200 140-90Q150-40 184 40Q204 168 80 182L-80 182Q-204 168-184 40Q-150-40-140-90Q-110-200 0-205Z',
 rini:'M-95-140Q0-160 95-140Q142-125 146-50L140 60Q128 146 44 158L-44 158Q-128 146-140 60L-146-50Q-142-125-95-140Z'};
KPL.dodi='M0-172Q168-168 180-14Q180 168 0 176Q-180 168-180-14Q-168-168 0-172Z';KPL.mak='M-100-164Q0-182 100-164Q160-142 162-40Q168 92 118 146Q76 188 0 190Q-76 188-118 146Q-168 92-162-40Q-160-142-100-164Z';KPL.supir='M-120-160Q0-184 120-160Q172-140 176-50Q190 60 150 120Q100 184 0 188Q-100 184-150 120Q-190 60-176-50Q-172-140-120-160Z';KPL.kaus=KPL.bersih=KPL.bayu;
// EXTRA[nama]: rambut, baju, dan kumis tokoh yang digambar di berkas lain
const EXTRA={};let BK='dir',SOPIR='supir',odongBalik=0;function tokoh(nm,o){const k={...TOK[nm],...(o.jas||0),...(o.warna||0),...(o.kaos?{baju:'#fbfaf5',kerah:'#e9b386'}:0)},t=o.t,br=Math.sin(t*3.1+(o.ph||0))*4,m=o.o||0,mood=o.mood||'biasa',jas=o.jas||nm==='dodi'||nm==='bayu'||nm==='dir',muda=nm==='bayu'||nm==='kaus'||nm==='bersih';
 const lk=o.look||[0,0],hk=o.kiri||[-185,330],hn=o.kanan||[185,330],SY=.78;c.lineJoin='round';c.lineCap='round';
 E(0,512,175,22,'rgba(40,15,45,.22)',0);
 c.save();c.scale(1,SY);
 const sp=muda||nm==='dodi'?'#f4f1ea':'#3a2a30';for(const q of[-1,1])at(q*58,380,1,()=>{R(-46,0,92,240,k.celana,16);P(q<0?'M-64 272q-4-62 58-62t62 62z':'M-56 272q0-62 62-62t58 62z',sp);if(muda)L(q<0?'M-60 260L52 260':'M-52 260L60 260',9,'#ef6f5e')},o.lari?Math.sin(t*17+q*1.57+(o.ph||0))*.6:0);
 const b=P(`M-60 ${8+br}Q-140 ${14+br}-146 ${95+br}L${nm==='dodi'?-178:-158} ${nm==='dodi'?585:425}Q0 ${nm==='dodi'?616:456} ${nm==='dodi'?178:158} ${nm==='dodi'?585:425}L146 ${95+br}Q140 ${14+br} 60 ${8+br}Z`,k.baju);
 shade(b,()=>titik(()=>c.fillRect(48,0,140,640)));
 if(jas){P(`M-52 ${8+br}L0 ${205+br}L52 ${8+br}Z`,k.dalam,8);P(`M-16 ${18+br}L16 ${18+br}L22 ${120+br}L0 ${160+br}L-22 ${120+br}Z`,k.dasi,7);
  P(`M-60 ${6+br}L-92 ${70+br}L-60 ${90+br}L0 ${215+br}L-38 ${8+br}Z`,k.kerah,8);P(`M60 ${6+br}L92 ${70+br}L60 ${90+br}L0 ${215+br}L38 ${8+br}Z`,k.kerah,8);
  L(`M0 ${215+br}L0 ${nm==='dodi'?598:436}`,8);E(-20,285,9,11,'#e9c46a',5);E(-20,350,9,11,'#e9c46a',5);L('M-118 330L-62 330',8);L('M66 330L118 330',8);P(`M72 ${150+br}l44 0l-6 -24l-14 10l-12 -14l-8 14z`,'#f2c230',6)}
 if(nm==='kaus'){L(`M-50 ${10+br}Q0 ${55+br} 50 ${10+br}`,9);P(`M-70 ${130+br}q50-40 95-5q55 15 40 75q-12 60-60 45q-20 55-55 10q-60-10-45-65q-10-40 25-60z`,'#e0a02e',0);E(70,310+br,16,20,'#e0a02e',0);E(-85,300+br,12,16,'#e0a02e',0)}
 if(nm==='bersih')L(`M-50 ${10+br}Q0 ${55+br} 50 ${10+br}`,9);
 if(nm==='satpam'){L(`M0 ${20+br}L0 436`,7);R(-100,120+br,66,52,k.kerah,8,7);R(34,120+br,66,52,k.kerah,8,7);R(36,88+br,64,28,'#1d2740',4,5);T('SATPAM',68,103+br,14,'#fff');P(`M-68 88l8 14 16 2-12 11 3 16-15-8-15 8 3-16-12-11 16-2z`,'#f2c230',5);R(-156,388,312,40,'#1a1a22',6);R(-28,384,56,48,'#d6b04c',6,7)}
 if(nm==='darman'&&!o.jas&&!o.polos){shade(b,()=>{for(let i=-3;i<4;i++){kotak(i*48-6,0,12,470,'rgba(255,255,255,.4)');kotak(-170,220+i*62,340,12,'rgba(160,60,30,.28)')}});P(b,null);P(`M-70 ${4+br}Q-96 200-60 330L-28 330Q-60 190-36 ${4+br}Z`,'#ffe36b',7);P(`M70 ${4+br}Q96 180 62 280L30 280Q60 170 36 ${4+br}Z`,'#ffe36b',7);for(let i=0;i<6;i++)L(`M-74 ${90+i*40}l16 0`,5)}
 if(nm==='supir'&&!o.jas){if(!o.kaos)shade(b,()=>{for(let i=0;i<5;i++)kotak(-170,70+i*82,340,34,'#ffd97a')});P(b,null);P(`M-84 ${6+br}Q0 ${70+br} 84 ${6+br}L70 ${190+br}L34 ${190+br}L44 ${72+br}Q0 ${96+br}-44 ${72+br}L-34 ${230+br}L-72 ${230+br}Z`,'#8fd8ff',8)}
 if(nm==='mak'){P('M-150 400L150 400L166 600Q0 624-166 600Z',k.celana,9);for(let i=0;i<5;i++)E(-116+i*58,500+i%2*40,15,15,null,6);if(!o.jas&&!o.polos){P(`M-74 ${110+br}L74 ${110+br}L132 520Q0 544-132 520Z`,'#ffd9e0',9);L(`M-74 ${110+br}L-48 ${10+br}M74 ${110+br}L48 ${10+br}`,13,'#ef8aa0');R(-58,300,116,92,'#ef8aa0',12,8)}}
 if(nm==='rini'){L(`M0 ${120+br}L0 436`,7);if(!o.polos){R(55,235,62,88,'#fff',8,7);E(86,265,14,16,'#f1c39b',5);R(68,294,36,9,k.hair,3,0)}}
 EXTRA[nm]?.badan?.(br,k,b);
 c.restore();
 lengan(-120,62+br,hk[0],hk[1]*(hk[1]>0?.8:1),k,-46);lengan(120,62+br,hn[0],hn[1]*(hn[1]>0?.8:1),k,46);
 // kepala
 c.save();c.translate(0,-10);c.rotate((o.miring||0)+Math.sin(t*2.3+(o.ph||0))*.014+m*.022*Math.sin(t*9));c.translate(0,-165+br*.6-m*6);if(nm==='dodi'){c.translate(0,-22);c.scale(1.16,1.16)}
 const sx=lk[0]*13,sy=lk[1]*9,hot=o.merah||0;EXTRA[nm]?.belakang?.(t,k);
 if(nm==='rini'){P('M-150-150Q0-245 150-150Q208-70 196 60Q216 170 176 236Q90 306 0 292Q-90 306-176 236Q-216 170-196 60Q-208-70-150-150Z',k.hair,10);shade(new Path2D('M-150-150Q0-245 150-150Q208-70 196 60Q216 170 176 236Q90 306 0 292Q-90 306-176 236Z'),()=>titik(()=>c.fillRect(110,-260,160,600)));
  P('M-140-138Q0-222 140-138Q0-176-140-138Z','#ffd9c2',7);L('M-130 190Q-20 262 130 176',7);L('M-96 232Q0 280 110 222',6);E(118,196,15,15,'#ffd34d',6)}
 else{const e=nm==='dir'?158:nm==='satpam'?182:nm==='darman'?166:176;for(const q of[-1,1]){R(q*e-28+sx*.3,-18,56,76,k.skin,26);L(`M${q*(e+4)+sx*.3} 4q${q*12} 14 0 28`,6)}}
 const h=at2(nm==='rini'?sx*.35:0,()=>P(KPL[nm],k.skin,10));
 c.save();if(nm==='rini')c.translate(sx*.35,0);shade(h,()=>{titik(()=>{c.beginPath();c.moveTo(118,-230);c.quadraticCurveTo(150,40,40,230);c.lineTo(300,230);c.lineTo(300,-230);c.fill()});
  if(hot){c.globalAlpha=hot*.62;kotak(-250,-250,500,500,'#e8322a');c.globalAlpha=1}if(mood==='panik'){kotak(-250,-250,500,190,'rgba(110,140,235,.24)');for(let i=0;i<5;i++)L(`M${-70+i*26} -150l0 ${46+i%2*16}`,6,'rgba(70,80,170,.55)')}});c.restore();
 if(muda){const w=Math.sin(t*3)*5;P(`M-186 6Q-214-120-150-186Q-96-232-10-212Q${60+w}-284 ${168+w}-236Q${120+w}-226 ${128+w}-206Q226-176 186 6Q172-40 166-86Q70-64-4-124Q-52-72-160-84Q-172-40-186 6Z`,k.hair,9);L('M-118-168Q-60-196 0-178',11,'#7a5148');L(`M40-206Q84-236 ${124+w}-232`,8,'#7a5148')}
 if(nm==='dir'){P('M-166 40Q-196-60-172-150Q-120-262 20-250Q190-244 178-110Q184-40 166 40Q150-20 146-92Q40-110-40-178Q-90-110-146-92Q-150-20-166 40Z',k.hair,9);L('M-90-196Q-10-232 80-206M-60-168Q10-206 110-170',8,'#e3e5ea')}
 if(nm==='satpam'){P('M-172-20Q-180-90-160-120L160-120Q180-90 172-20L152-70L-152-70Z',k.hair,8);P('M-186-104Q-206-206-110-238Q0-262 110-238Q206-206 186-104Z','#2b3f73');P('M-196-108L196-108Q222-70 150-66Q0-86-150-66Q-222-70-196-108Z','#1b2747');P('M0-222l34 14v30q-6 26-34 38q-28-12-34-38v-30z','#f2c230',7)}
 if(nm==='darman'){for(const q of[-1,1])P(`M${q*150}-100Q${q*214}-90 ${q*196} 30Q${q*170} 20 ${q*160}-30Z`,k.hair,8);L('M-30-204Q-60-250-10-262M6-206Q10-256 56-246',8);if(o.peci)P('M-158-86L-140-216Q0-250 140-216L158-86Q0-116-158-86Z','#241a28',10);else R(-150,-112,300,34,'#4a7fc9',14,8)}
 if(nm==='dodi'){P('M-176-40Q-184-120-120-140L120-140Q184-120 176-40Q140-86 84-84Q40-58 0-86Q-50-56-90-84Q-140-86-176-40Z',k.hair,8);P('M-170-108Q-170-262 0-268Q170-262 170-108Z','#d8343a',10);P('M-66-108Q-78-236 0-268Q78-236 66-108Z','#fff',8);E(0,-272,17,12,'#d8343a',7);P('M-178-104Q0-150 178-104Q226-56 150-60Q0-96-150-60Q-226-56-178-104Z','#d8343a',10);T('SD',0,-172,62,'#d8343a')}
 if(nm==='mak'){E(0,-236,72,58,k.hair,10);L('M-40-250Q0-214 42-248',7,'#9d99a8');P('M-170 10Q-196-120-130-176Q0-236 130-176Q196-120 170 10Q160-70 100-104Q40-128 0-176Q-40-128-100-104Q-160-70-170 10Z',k.hair,9);L('M-130-130Q-80-176-20-186M130-130Q80-176 20-186',7,'#9d99a8');L('M50-262L104-300',10,'#e9c46a')}
 if(nm==='supir'){P('M-160 70Q-150 196 0 204Q150 196 160 70Q110 122 0 120Q-110 122-160 70Z',k.hair,9);if(o.rapi)P('M-182 0Q-212-150-110-196Q30-250 130-190Q206-140 182 0Q160-50 150-92Q20-60-60-130Q-110-84-152-92Q-164-40-182 0Z',k.hair,9);else{P('M-150-96Q-150-226-60-234Q0-242 60-234Q150-226 150-96Z','#ffd34d');P('M-216-70Q-190-128-146-128L146-128Q190-128 216-70Q120-104 0-104Q-120-104-216-70Z','#f2b134');L('M-146-132Q0-150 146-132',16,'#ef5b4c')}}
 EXTRA[nm]?.rambut?.(t,k,sx,sy);
 // mata: lonjong hitam polos dengan kilau
 const q0=(t*.37+(o.ph||0)*.31)%1,bl=q0<.035,ex=nm==='rini'?58:nm==='dir'?62:72,ey=(nm==='darman'?6:-6)+sy;
 for(const q of[-1,1]){const x=q*ex+sx,wd=mood==='kaget'?1.4:mood==='panik'?.62:1,jx=mood==='panik'?Math.sin(t*47+q)*3:0;
  if(nm==='dir')R(x-52-sx*.3,ey-48,104,96,'rgba(255,255,255,.55)',26,10);
  if(bl||o.merem||(mood==='senang'&&o.tutup))L(`M${x-32} ${ey+6}Q${x} ${mood==='senang'?ey-34:ey+24} ${x+32} ${ey+6}`,14);
  else{const ox=lk[0]*13+jx,oy=lk[1]*13;E(x+ox,ey+oy,21*wd,31*wd,'#2a1428',0);E(x+ox-7*wd,ey+oy-11*wd,7.5*wd,9*wd,'#fff',0);E(x+ox+7*wd,ey+oy+12*wd,4*wd,4*wd,'#fff',0);if(mood==='marah')P(`M${x-46} ${ey-50}L${x+46} ${ey-50}L${x+46} ${ey-20+q*-10}L${x-46} ${ey-20+q*10}Z`,hot?'#dd6a50':k.skin,0);if(nm==='rini'||EXTRA[nm]?.bulu)L(`M${x+q*17} ${ey+oy-24}l${q*17}-13M${x+q*22} ${ey+oy-8}l${q*17}-6`,8)}
  const by=ey-(mood==='kaget'||mood==='panik'?82:mood==='marah'?48:62),an={biasa:-3,senang:-5,panik:-20,kaget:-8,marah:18,bingung:q<0?14:-14}[mood]||0;
  L(`M${x-q*28} ${by+an}Q${x} ${by-8} ${x+q*28} ${by-an}`,nm==='rini'||EXTRA[nm]?.bulu?12:21,nm==='dir'?'#8b8d98':nm==='supir'?'#e3dfd6':nm==='mak'?'#8f8b98':EXTRA[nm]?.alis||OUT);
  for(let i=-1;i<2;i++)L(`M${x+q*34+i*13+4} ${ey+58}l-8 16`,6,'rgba(226,80,80,.55)')}
 if(nm==='dir')L(`M${-10+sx} ${ey-6}L${sx+10} ${ey-6}`,10);
 E(sx*1.7,ey+40,nm==='darman'?30:nm==='satpam'?26:nm==='rini'?14:20,nm==='darman'?22:nm==='rini'?11:16,nm==='satpam'?'#a86a42':'#e58a63',7);
 const mx=sx*1.2,my=98+sy+(nm==='dir'?16:0)+(nm==='darman'?22:0);
 if(m>.08){const a=30+m*20,h2=9+m*36;const p=new Path2D();p.roundRect(mx-a,my-h2*.7,a*2,h2*1.7,[12,12,a*.8,a*.8]);P(p,'#7a1f35',8);shade(p,()=>{E(mx,my+h2*.95,a*.7,h2*.55,'#ff8a80',0);kotak(mx-a,my-h2*.7,a*2,Math.min(13,h2*.42),'#fff');if(nm==='dodi')kotak(mx-2,my-h2*.7,17,14,'#7a1f35')});P(p,null,8)}
 else if(mood==='senang')P(`M${mx-46} ${my-12}L${mx+46} ${my-12}Q${mx+40} ${my+34} ${mx} ${my+34}Q${mx-40} ${my+34} ${mx-46} ${my-12}Z`,'#7a1f35',8);
 else if(mood==='panik'){R(mx-46,my-14,92,34,'#fff',14,8);L(`M${mx-40} ${my+3}L${mx+40} ${my+3}M${mx-22} ${my-12}l0 30M${mx} ${my-12}l0 30M${mx+22} ${my-12}l0 30`,5)}
 else if(mood==='kaget')R(mx-24,my-16,48,58,'#7a1f35',22,8);
 else if(mood==='marah')L(`M${mx-38} ${my+12}Q${mx} ${my-16} ${mx+38} ${my+12}`,11);
 else if(mood==='bingung')L(`M${mx-30} ${my+8}L${mx+30} ${my-6}`,11);
 else L(`M${mx-28} ${my}Q${mx} ${my+18} ${mx+28} ${my}`,11);
 if(nm==='satpam'||nm==='dir'){const u=m*5,y=my-34-u;P(`M${mx-70} ${y+20}Q${mx-60} ${y-10} ${mx} ${y-6}Q${mx+60} ${y-10} ${mx+70} ${y+20}Q${mx} ${y+8} ${mx-70} ${y+20}Z`,nm==='dir'?'#d5d7de':k.hair,8)}
 if(nm==='darman')for(const q of[-1,1])L(`M${mx+q*6} ${my-32-m*4}Q${mx+q*40} ${my-34} ${mx+q*70} ${my-50}`,10);
 EXTRA[nm]?.depan?.(mx,my,m);
 if(mood==='panik')for(let i=0;i<3;i++){const p=(t*.8+i*.37)%1,x=[-130,126,160][i],y=-100+p*190;c.globalAlpha=1-p*.7;P(`M${x} ${y-24}Q${x+20} ${y+8} ${x} ${y+16}Q${x-20} ${y+8} ${x} ${y-24}Z`,'#8fd8ff',7);c.globalAlpha=1}
 if(hot>.5)for(const q of[-1,1])for(let i=0;i<3;i++){const p=(t*1.3+i/3)%1;c.globalAlpha=(1-p)*.9;E(q*(200+p*150),-10-p*70+i*8,20+p*36,18+p*30,'#fff',6);c.globalAlpha=1}
 c.restore();
}
function at2(x,f){c.save();c.translate(x,0);const p=f();c.restore();return p}
// ---- latar ----
const cache={};function latar(n,f){if(!cache[n]){const k=document.createElement('canvas');k.width=W+400;k.height=H+400;const o=c;c=k.getContext('2d');c.translate(200,200);c.lineJoin='round';f();c=o;cache[n]=k}c.drawImage(cache[n],-200,-200)}
function kotak(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
const lobi=()=>{kotak(-200,-200,1500,2400,lin(0,0,0,1500,'#ffe9c4','#f7cf98'));for(let i=0;i<9;i++)kotak(-200+i*170,-200,4,1600,'rgba(160,90,40,.12)');
 kotak(-200,1450,1500,800,lin(0,1450,0,2100,'#c98f63','#a86e49'));L('M-200 1450L1300 1450',10);for(let i=0;i<8;i++)L(`M${540+(i-3.5)*200} 1450L${540+(i-3.5)*420} 2120`,4,'rgba(60,25,20,.25)');
 kotak(-200,1400,1500,46,'#8c5636');L('M-200 1400L1300 1400',8);
 R(-60,560,420,880,'#6fb7d6',10,12);kotak(-40,580,185,850,'#a9dcee');kotak(160,580,185,850,'#a9dcee');L('M150 565L150 1435',14);c.globalAlpha=.5;P('M-20 1100L120 700L145 700L145 780L-20 1240Z','#fff',0);P('M190 1300L340 860L340 960L200 1400Z','#fff',0);c.globalAlpha=1;L('M125 960L125 1080M175 960L175 1080',16,'#e9c46a');
 R(500,600,470,170,'#24406b',22,10);T('PT MAJU',735,655,66,'#ffd34d');T('MUNDUR TBK',735,718,50,'#fff');
 R(560,1130,640,330,'#9c5b3c',14,11);R(530,1095,720,56,'#d99a63',12,10);for(let i=0;i<4;i++)R(600+i*150,1190,110,220,'#b26d49',8,7);
 at(440,1455,1,()=>{for(let i=-3;i<=3;i++)P(`M0-130Q${i*50}-${330-Math.abs(i)*30} ${i*75}-${330-Math.abs(i)*55}Q${i*70+30}-220 0-130Z`,i%2?'#3fa05a':'#2f8a4c',8);P('M-65-140L65-140L45 0L-45 0Z','#e9724c')})};
const kamar=()=>{kotak(-200,-200,1500,2400,lin(0,0,0,1500,'#bfe3cf','#8fc7ae'));for(let i=0;i<9;i++)for(let j=0;j<10;j++)E(-120+i*170+(j%2)*85,-100+j*160,9,9,'rgba(255,255,255,.35)',0);
 kotak(-200,1450,1500,800,lin(0,1450,0,2000,'#b98a68','#8f6349'));L('M-200 1450L1300 1450',10);for(let i=0;i<5;i++)L(`M-200 ${1530+i*i*30+i*40}L1300 ${1530+i*i*30+i*40}`,4,'rgba(60,25,20,.25)');
 R(60,560,330,360,'#fff',12,11);kotak(80,580,290,320,lin(0,580,0,900,'#7cc7f2','#d8f1ff'));E(290,660,38,38,'#ffd34d',0);L('M225 565L225 915M65 740L385 740',11);P('M30 530L420 530L420 560Q390 760 350 590L90 590Q60 760 30 560Z','#f08a5d');
 R(700,620,430,830,'#a9683f',12,12);L('M915 625L915 1445',10);E(885,1040,13,13,'#e9c46a',6);E(945,1040,13,13,'#e9c46a',6);
 R(-180,1270,560,170,'#5b79c9',40,11);R(-170,1210,220,110,'#fff',44,10);R(470,650,170,220,'#ffd34d',6,9);T('HARI',555,715,42,OUT);T('PERTAMA',555,760,34,'#e2483d');T('KERJA!',555,808,42,OUT)};
const rapat=()=>{kotak(-200,-200,1500,2400,lin(0,0,0,1400,'#c9d6ee','#97aed6'));
 for(const x of[-150,790]){R(x,520,380,560,'#fff',10,11);kotak(x+18,538,344,524,lin(0,538,0,1060,'#77c3ef','#dff3ff'));for(let i=0;i<5;i++)kotak(x+18+i*70,1062-[190,300,140,350,230][i],62,[190,300,140,350,230][i],i%2?'#8fa9cf':'#a5bcdd');L(`M${x+190} 525L${x+190} 1075`,10)}
 R(260,540,500,400,'#fff',14,12);T('LABA BULAN INI',510,595,44,OUT);L('M320 880L700 880M320 880L320 650',8);P('M330 670L420 710L490 690L570 800L625 780L690 872',null,16,'#e2483d');P('M700 885l-46-14l34-32z','#e2483d',6);
 kotak(-200,1400,1500,800,lin(0,1400,0,2000,'#5b668f','#414a70'));L('M-200 1400L1300 1400',10)};
const pintuRuang=()=>{kotak(-200,-200,1500,2400,lin(0,0,0,1400,'#c9d6ee','#97aed6'));kotak(-200,1450,1500,800,lin(0,1450,0,2000,'#5b668f','#414a70'));L('M-200 1450L1300 1450',10);R(-130,640,240,300,'#fff',10,10);T('DILARANG',-10,740,38,'#e2483d');T('PANIK',-10,795,56,OUT);R(900,700,330,60,'#a9683f',6,9);for(let i=0;i<5;i++)R(925+i*44,590+(i%3)*14,38,110-(i%3)*14,['#e2483d','#ffd34d','#3fa05a','#5b79c9','#f08a5d'][i],4,7)};
function sinar(t,a,b){c.save();c.translate(540,900);c.rotate(t*.25);for(let i=0;i<16;i++){c.fillStyle=i%2?a:b;c.beginPath();c.moveTo(0,0);c.arc(0,0,1700,i*Math.PI/8,(i+1)*Math.PI/8);c.fill()}c.restore()}
function meja(t,o={}){const pal=[['#241a1c','#e9b386','#d9594c'],['#e6a93a','#f1c39b','#5b79c9'],['#3a2a26','#c58a5e','#3fa05a']];
 P('M-120 1420L1200 1420L1330 1760L-250 1760Z',lin(0,1420,0,1760,'#d99a63','#b26d49'),12);P('M-250 1760L1330 1760L1330 2150L-250 2150Z','#7f4a30',11);
 at(540,1500,1,()=>{E(0,20,150,42,'#fff',9);E(0,14,112,28,'#e3e8f2',5);const n=o.g??6;for(let i=0;i<n;i++)at(-75+i%4*50+(i>3?25:0),i>3?-34:0,1,()=>P('M-34 16Q-30-26 0-28Q34-24 36 14Q0 30-34 16Z','#e8a03a',7),(i%3-1)*.2)});
 for(const x of[170,900]){R(x-34,1500,68,82,'#fff',8,8);P(`M${x+34} 1520q36 0 30 28t-32 16`,null,8);}
}
function penonton(t,o={}){[[130,'#241a1c','#d9594c'],[540,'#b5482f','#5b79c9'],[950,'#1f7a5a','#e9a13a']].forEach(([x,h,b],i)=>{const j=o.lompat?Math.abs(Math.sin(t*9+i*1.3))*26:0;at(x,1900-j,1,()=>{P('M-190 260Q-190 40 0 30Q190 40 190 260Z',b,11);E(0,-80,128,130,h,11);L('M-70-150Q-20-190 40-172',10,'rgba(255,255,255,.25)');
 if(o.lompat)for(const q of[-1,1]){const g=Math.abs(Math.sin(t*19+i))*46;c.lineCap='round';L(`M${q*150} 130Q${q*210} 0 ${q*(26+g)} -250`,64);L(`M${q*150} 130Q${q*210} 0 ${q*(26+g)} -250`,46,b);E(q*(22+g),-272,34,42,'#e9b386',9)}})})}
const laundry=()=>{kotak(-200,-200,1500,2400,lin(0,0,0,1500,'#f9d5dc','#efaebb'));for(let i=0;i<8;i++)kotak(-200+i*200,-200,100,1650,'rgba(255,255,255,.22)');kotak(-200,1450,1500,800,'#a5748c');L('M-200 1450L1300 1450',10);
 R(150,300,780,140,'#1f8f8a',26,11);T('LAUNDRY DARMAN',540,376,78,'#fff6e4');L('M-200 540L1300 540',14,'#8b7a90');for(let i=0;i<7;i++){const x=i*170+30;L(`M${x} 540l0 34`,8);P(`M${x-30} 580L${x+30} 580L${x+74} 630L${x+48} 664L${x+42} 640L${x+42} 800L${x-42} 800L${x-42} 640L${x-48} 664L${x-74} 630Z`,['#7cc7f2','#ffd97a','#ef8a7c','#9ad9a8','#c3a5e6','#fff','#f2a65a'][i],9)}
 for(const x of[-40,820]){R(x,960,320,480,'#fff',24,11);R(x+24,984,272,64,'#dfe6f2',14,7);E(x+260,1016,17,17,'#ef5b4c',6);E(x+160,1235,122,122,'#c9d3e6',10);E(x+160,1235,90,90,'#8fd8ff',9);P(`M${x+76} 1240q42-34 84 0t84 0q0 82-84 84t-84-84z`,'#5bb4e0',0)}};
function meja2(){P('M-120 1400L1200 1400L1200 2150L-120 2150Z','#d9825f',12);R(-150,1370,1380,64,'#f7c59f',12,11);for(let i=0;i<5;i++)R(20+i*220,1640,170,240,'#c46f4e',12,8)}
function kertas(p){P('M-230-290L-90-300L60-286L226-296L236 0L224 290L70 280L-80 296L-234 284L-226 40Z','#fffdf4',10);L('M-226-90L232-110M-60-296L-76 292',4,'rgba(120,90,130,.25)');c.save();c.beginPath();c.rect(-240,-300,p?480*1:0,600);c.clip();c.globalAlpha=p;T('Ide hemat #1',0,-190,68,'#ef5b4c');L('M-150-146L150-150',7,'#ef5b4c');T('Kurangi',0,-50,80,OUT);T('gorengan',0,40,80,OUT);T('rapat!!',0,130,80,OUT);T('ttd. Direktur',50,236,40,'#3b5fb0');c.restore();c.globalAlpha=1}
function gorengan(){E(0,40,112,30,'#fff',8);for(let i=0;i<4;i++)at(-54+i*36,10-(i%2)*24,1,()=>P('M-34 16Q-30-26 0-28Q34-24 36 14Q0 30-34 16Z','#e8a03a',8));L('M-84-56L84 56M84-56L-84 56',17,'#ef5b4c')}
function konfeti(t){for(let i=0;i<34;i++){const x=(i*173)%1080,y=((i*97+t*520)%1500)-60;at(x+Math.sin(t*4+i)*30,y+200,1,()=>R(-11,-16,22,32,['#ffd34d','#ef5b4c','#3fa05a','#5b79c9','#fff'][i%5],3,4),t*5+i)}}
function kaget(x,y,p){if(p<=0)return;at(x,y,back(p),()=>{for(const a of[-.5,0,.5])at(0,0,1,()=>P('M-9-20L-15-92L15-92L9-20Z','#ffd34d',7),a)})}
function balon(x,y,s,p,z=80){if(p<=0)return;at(x,y,back(p),()=>{E(0,0,130,92,'#fff',10);E(-95,110,24,20,'#fff',8);E(-130,160,13,11,'#fff',7);T(s,0,6,z,OUT)})}
function jasObj(){L('M0-215q0-46 28-46t22 32q-8 22-50 34',11);P('M0-200L-190-100L190-100Z',null,13);P('M-60-150Q-190-120-205-60L-255 210L-165 232L-140 60L-150 330Q0 356 150 330L140 60L165 232L255 210L205-60Q190-120 60-150L0 40Z','#8a5a34',10);
 P('M-60-150L-100-70L-64-52L0 60L-34-140Z','#6d4326',8);P('M60-150L100-70L64-52L0 60L34-140Z','#6d4326',8);L('M0 60L0 342',8);E(-22,150,11,11,'#e9c46a',5);E(-22,230,11,11,'#e9c46a',5);P('M72 20l44 0l-6-24l-14 10l-12-14l-8 14z','#f2c230',6);L('M-128 220L-62 220M62 220L128 220',8)}
// ---- adegan ---- u=detik sejak adegan mulai, d=lama, m=mulut pembicara
const A={
hook(t,u,d){latar('lobi',lobi);at(560,1130,1.12,()=>tokoh('bayu',{t,mood:'panik',look:[Math.sin(t*2.4),0],kiri:[-250,150+Math.sin(t*5)*14],kanan:[250,150-Math.sin(t*5)*14]}));0},
soto(t,u,d){latar('kamar',kamar);const h=u<.75;at(600,1080,1.05,()=>tokoh(h?'bersih':'kaus',{t,mood:h?'senang':'kaget',look:h?[-.6,.7]:[0,1],kiri:h?[-150,170]:[-240,110],kanan:h?[90,190]:[240,110]}));
 const q=ease((u-.55)/.3);at(mix(480,300,q),mix(1240,1480,q),1,()=>{P('M-95-20L95-20Q85 70 0 72Q-85 70-95-20Z','#fff',10);L('M-88 14L88 14',9,'#e2483d');E(0,-20,95,26,'#e0a02e',9);E(-20,-22,20,10,'#fff',4);if(h)for(let i=-1;i<2;i++)L(`M${i*38}-60q${14*Math.sin(t*4+i)}-24 0-48t0-44`,8,'rgba(255,255,255,.8)')},mix(0,-1.9,q));
 if(u>.6&&u<1.25)for(let i=0;i<11;i++){const p=(u-.6)/.65,a=i*.571;c.globalAlpha=1-p;E(570+Math.cos(a)*p*330,1220+Math.sin(a)*p*210+p*p*150,20,24,'#e0a02e',7);c.globalAlpha=1}},
jas(t,u){sinar(t,'#ffd97a','#ffcb52');const p=back(u/.5);at(540,940,1.55*p,jasObj,Math.sin(t*2.2)*.05);
 for(let i=0;i<7;i++){const a=i*2.4,s=(Math.sin(t*4+i*2)+1)*.5;at(540+Math.cos(a)*400,930+Math.sin(a)*430,s,()=>P('M0-48Q6-6 48 0Q6 6 0 48Q-6 6-48 0Q-6-6 0-48Z','#fff',7))}if(u>.7)at(790,1270,back((u-.7)*3),()=>{R(-150,-55,300,110,'#fff',14,9);T('punya Om',0,-20,42,OUT);T('DARMAN',0,24,48,'#e2483d')},-.1)},
satpam(t,u,d,m){latar('lobi',lobi);const g=back(u/.4);at(730,1130,1.1,()=>tokoh('satpam',{t,o:m,mood:'senang',look:[-1,0],kiri:[mix(-190,-215,g),mix(350,-150,g)],kanan:[195,350]}));at(mix(-200,230,ease(u/.8)),1180,1.02,()=>tokoh('bayu',{t,ph:2,mood:'bingung',look:[1,0]}),u<.8?Math.sin(u*16)*.03:0)},
bingung(t,u){latar('lobi',lobi);at(540,1190,1.42,()=>tokoh('bayu',{t,mood:'bingung',look:[Math.sin(u*2.2),-.4],miring:.07,kanan:[215,-60+Math.sin(t*10)*8]}));balon(870,560,'???',(u-.25)*3,96)},
rini(t,u,d,m){latar('lobi',lobi);at(mix(1300,760,back(u/.5)),1130,1.08,()=>tokoh('rini',{t,o:m,mood:'senang',look:[-1,0],kiri:[-265,120+Math.sin(t*7)*22],kanan:[230,130-Math.sin(t*7)*22]}));at(270,1170,1.02,()=>tokoh('bayu',{t,ph:2,mood:'kaget',look:[1,0]}))},
rini2(t,u){latar('lobi',lobi);at(540,1200,1.4,()=>tokoh('bayu',{t,mood:'panik',look:[Math.sin(t*3),.3],kiri:[-70,330],kanan:[70,330]}),Math.sin(t*13)*.018);balon(860,570,'WC?',(u-.3)*3,88)},
rapat(t,u,d,m){latar('rapat',rapat);at(330,1130,.92,()=>tokoh('bayu',{t,ph:2,mood:'panik',look:[1,-.2]}));at(760,1110,.94,()=>tokoh('rini',{t,o:m,mood:'biasa',look:[-1,0],kanan:[235,-20+Math.sin(t*4)*18]}));meja(t);penonton(t)},
panik(t,u){sinar(t,'#7a4fb0','#8f62c8');[[150,620],[930,600],[130,1330],[950,1340],[540,430]].forEach(([x,y],i)=>at(x,y,back((u-i*.13)*3),()=>{for(const q of[-1,1]){E(q*66,0,58,66,'#fff',9);const a=Math.atan2(950-y,540-x-q*66);E(q*66+Math.cos(a)*28,Math.sin(a)*32,24,27,OUT,0);L(`M${q*110} -92L${q*30} -74`,16)}}));
 at(540+Math.sin(t*60)*4,1130,1.12,()=>tokoh('bayu',{t,mood:'panik',look:[Math.sin(t*7),Math.cos(t*5)*.5],kiri:[-205,-90],kanan:[205,-90]}))},
jawab(t,u,d,m){latar('rapat',rapat);at(540,1090,1.12,()=>tokoh('bayu',{t,o:m,mood:'panik',look:[.5,.8],kanan:[210,250],kiri:[-240,170+Math.sin(t*6)*12]}));meja(t);},
hening(t,u){latar('rapat',rapat);at(330,1130,.92,()=>tokoh('bayu',{t:.8,mood:'panik',look:[Math.sin(u*5),0]}));at(760,1110,.94,()=>tokoh('rini',{t:1.1,mood:'biasa',look:[-1,0]}));meja(t);penonton(0);kotak(-200,-200,1500,2400,'rgba(20,25,60,.28)');for(let i=0;i<3;i++)if(u>.3+i*.4)E(440+i*100,470,26,26,'#fff',9)},
jenius(t,u,d,m){sinar(t*3,'#ffd34d','#ff9f45');at(540,1160,1.4,()=>tokoh('rini',{t,o:m,mood:'senang',tutup:1,look:[0,-.3],kiri:[-245,-150+Math.sin(t*16)*16],kanan:[245,-150-Math.sin(t*16)*16]}))},
tepuk(t,u){latar('rapat',rapat);at(330,1130,.92,()=>tokoh('bayu',{t,mood:'bingung',look:[Math.sin(t*3),.4]}));const g=Math.abs(Math.sin(t*19))*40;at(760,1110-Math.abs(Math.sin(t*9))*18,.94,()=>tokoh('rini',{t,mood:'senang',tutup:1,kiri:[-30-g,120],kanan:[30+g,120]}));meja(t,{g:2});penonton(t,{lompat:1});
 for(let i=0;i<34;i++){const x=(i*173)%1080,y=((i*97+t*520)%1500)-60;at(x+Math.sin(t*4+i)*30,y+200,1,()=>R(-11,-16,22,32,['#ffd34d','#e2483d','#3fa05a','#5b79c9','#fff'][i%5],3,4),t*5+i)}},
pintu(t,u,d){buka(t,ease((u-.25)/1.5),0,0)},
direktur(t,u,d,m){buka(t,1,1,m,u)},
kembar(t,u){for(const q of[0,1]){c.save();c.beginPath();q?(c.moveTo(585,-300),c.lineTo(1400,-300),c.lineTo(1400,2300),c.lineTo(495,2300)):(c.moveTo(585,-300),c.lineTo(-300,-300),c.lineTo(-300,2300),c.lineTo(495,2300));c.closePath();c.clip();kotak(-300,-300,1800,2700,q?'#2f6fb5':'#e9724c');const g=back(u/.45);
  at(q?mix(1400,815,g):mix(-300,265,g),1000,1.05,()=>tokoh(q?'dir':'bayu',{t,ph:q*2,mood:q?'marah':'kaget',look:[q?-1:1,.3]}));c.restore()}L('M585-300L495 2300',20);L('M585-300L495 2300',9,'#fff');
 if(u>.7)for(const x of[265,815])at(x,1190,mix(1.7,1,ease((u-.7)*4)),()=>{c.setLineDash([34,24]);c.lineDashOffset=-t*60;E(0,0,215,225,null,15);c.strokeStyle='#ffd34d';c.lineWidth=11;c.beginPath();c.ellipse(0,0,215,225,0,0,7);c.stroke();c.setLineDash([])});if(u>.9)at(540,560,back((u-.9)*3),()=>label('KEMBAR?!',0,0,140,'#fff6e4',OUT,0),-.05)},
siapa(t,u,d,m){latar('pintuRuang',pintuRuang);if(u<1.35){at(540,1210,1.5+u*.06,()=>tokoh('dir',{t,o:m,mood:'marah',look:[-.4,.2],kiri:[-240,60]}))}else{at(540+Math.sin(t*55)*5,1210,1.5,()=>tokoh('bayu',{t,mood:'panik',look:[.3,0],kiri:[-170,-20],kanan:[170,-20]}))}},
k_hook(t,u,d){A.kembar(t,Math.min(u,.59)+.3)},
k_siapa(t,u,d,m){latar('rapat',rapat);at(540,1150,1.35,()=>tokoh('dir',{t,o:m,mood:'marah',look:[-.5,.2],kiri:[-255,40+Math.sin(t*5)*12]}))},
k_ngaku(t,u,d,m){latar('pintuRuang',pintuRuang);at(540,1190,mix(1.3,1.12,ease(u/d)),()=>tokoh('bayu',{t,o:m,mood:'panik',look:[0,.6],kiri:[-60,300],kanan:[60,300]}),Math.sin(t*30)*.006)},
k_kaget(t,u,d,m){sinar(t*2,'#ef5b4c','#d94a3e');at(540,1180,1.42,()=>tokoh('rini',{t,o:m,mood:'kaget',look:[0,0],kiri:[-215,-60],kanan:[215,-60]}));kaget(540,560,u*3)},
k_sibuk(t,u){latar('rapat',rapat);const g=ease((u-1.7)*3);at(330,1130,.92,()=>tokoh('bayu',{t,mood:'bingung',look:[1,.2]}));at(760,1110,.94,()=>tokoh('rini',{t,ph:1,mood:'biasa',look:[mix(-1,.9,g),mix(0,-.8,g)],kiri:[-90,250],kanan:[90,250]}));at(760,1330,1,()=>{R(-95,-64,190,128,'#fff',6,9);T('SIBUK',0,-8,46,OUT);L('M-66 36L66 36',7,'#b9a8bd')},Math.sin(t*12)*.03*g);meja(t);penonton(t);
 for(let i=0;i<3;i++){const p=(t*.7+i/3)%1;if(g>.5){c.globalAlpha=1-p;at(900+Math.sin(t*3+i)*24,780-p*230,1,()=>{E(0,0,17,13,OUT,0);L('M15 0L15-62q26 6 28 32',9)});c.globalAlpha=1}}},
k_tanya(t,u,d,m){latar('pintuRuang',pintuRuang);at(300,1170,1.05,()=>tokoh('bayu',{t,mood:'panik',look:[1,0]}));at(770,1140,1.12,()=>tokoh('dir',{t,ph:2,o:m,mood:'marah',look:[-1,.2],kiri:[-255,100+Math.sin(t*6)*14]}))},
k_pinjam(t,u,d,m){latar('pintuRuang',pintuRuang);at(540,1180,1.32,()=>tokoh('bayu',{t,o:m,mood:'panik',look:[.7,-.2],kiri:[-60,190+Math.sin(t*8)*10],kanan:[225,150]}))},
k_siapa2(t,u,d,m){latar('pintuRuang',pintuRuang);at(540,1180,mix(1.25,1.6,ease(u/d)),()=>tokoh('dir',{t,o:m,mood:u<.8?'kaget':'bingung',look:[-.3,0]}));balon(880,520,'DARMAN?',(u-.2)*3,54)},
k_marah(t,u,d){const q=ease((u-.9)/1.1);sinar(t,'#f7b267','#f4845f');c.globalAlpha=q;kotak(-200,-200,1500,2400,'rgba(200,30,30,.35)');c.globalAlpha=1;at(540+Math.sin(t*50)*6*q,1180,1.42,()=>tokoh('dir',{t,mood:q>.2?'marah':'biasa',merah:q,look:[0,.2],kiri:[-205,200],kanan:[205,200]}))},
k_laundry(t,u,d,m){latar('laundry',laundry);at(700,1130,1,()=>tokoh('darman',{t,mood:'senang',look:[-.7,.3],kiri:[-190,150],kanan:[200,120+Math.sin(t*5)*30]}));meja2();at(mix(420,150,ease((u-1)/1.6)),1090,.62*mix(1,.55,ease((u-1)/1.6)),jasObj,Math.sin(t*3)*.08);for(let i=0;i<8;i++)E(120+i*130+Math.sin(t*2+i)*24,1300-((t*110+i*190)%1000),18+i%3*9,18+i%3*9,'rgba(255,255,255,.65)',5);if(u>1.6)balon(270,640,'HILANG!',(u-1.6)*3,60);kotak(-200,-200,1500,2400,'rgba(190,130,60,.16)')},
k_darman(t,u,d){if(u<d*.52){latar('laundry',laundry);at(560,1130,1.12,()=>tokoh('darman',{t,mood:'senang',tutup:Math.sin(t*2)>0,look:[0,0],kiri:[-250,40],kanan:[205,-100+Math.sin(t*9)*16]}));at(300,1040,.62,jasObj,Math.sin(t*4)*.1);meja2()}else{const v=u-d*.52;sinar(t,'#9ad9c8','#7cc9b6');at(540,930,1.5*back(v/.45),jasObj,Math.sin(t*2.2)*.05);at(540,1200,back((v-.4)*3),()=>label('MILIK PELANGGAN',0,0,82,'#ef5b4c','#fff',0),-.08)}},
k_periksa(t,u,d,m){latar('pintuRuang',pintuRuang);at(300,1170,1.05,()=>tokoh('bayu',{t,mood:'bingung',look:[.4,1],kanan:[70,mix(330,290,ease(u*2))]}));at(770,1140,1.12,()=>tokoh('dir',{t,ph:2,o:m,mood:'marah',look:[-1,.4],kiri:[-265,170+Math.sin(t*6)*14]}))},
k_kertas(t,u,d){sinar(t,'#ffe3a8','#ffd58a');at(540,mix(1500,960,back((u-.5)/.6)),1.2,()=>kertas(0),Math.sin(t*3)*.05-.06);at(540,1560,1,()=>{P('M-420-150Q0-60 420-150L460 500L-460 500Z','#8a5a34',12);L('M-400-90Q0 0 400-90',8,'#6d4326')})},
k_baca(t,u,d,m){latar('rapat',rapat);at(785,1130,1,()=>tokoh('rini',{t,o:m,mood:'biasa',look:[-1,.2],kiri:[-190,170],kanan:[150,250]}));at(350,960,back(u/.4)*1.05,()=>kertas(ease((u-.3)/1.2)),-.05);meja(t)},
k_hening(t,u){A.hening(t,u)},
k_tulisan(t,u,d,m){sinar(t*2,'#b79ce0','#a488d4');at(540,1190,mix(1.55,1.4,ease(u*4)),()=>tokoh('dir',{t,o:m,mood:'kaget',look:[-.6,.5],kiri:[-225,30],kanan:[190,250]}));at(225,1010,.5,()=>kertas(1),-.12)},
k_sama(t,u){for(const q of[0,1]){c.save();c.beginPath();c.rect(q?540:-300,-300,840,2700);c.clip();kotak(-300,-300,1800,2700,q?'#5fa8a0':'#f0a65e');at(q?815:265,1130,1.02,()=>tokoh(q?'dir':'bayu',{t,ph:q*2,mood:q?'senang':'kaget',look:[0,-.8],kanan:[150,20]}));c.restore();balon(q?800:280,610,'',(u-.5-q*.3)*3);const p=back((u-.6-q*.3)*3);if(p>0)at(q?800:280,630,p*.95,gorengan)}L('M540-300L540 2300',16,'#fff6e4')},
k_asisten(t,u,d,m){sinar(t,'#ffd97a','#ffcb52');at(320,1170,1.06,()=>tokoh('bayu',{t,mood:'kaget',look:[1,0]}));at(755,1140,1.12,()=>tokoh('dir',{t,ph:2,o:m,mood:'senang',look:[-1,0],kiri:[-225,30],kanan:[200,300]}));if(u>1.5)at(540,560,back((u-1.5)*3),()=>label('NAIK JABATAN',0,0,104,'#1f8f8a','#fff',0),-.04)},
k_tepuk(t,u,d){latar('rapat',rapat);const g=Math.abs(Math.sin(t*19))*40;at(330,1130-Math.abs(Math.sin(t*7))*30,.92,()=>tokoh('bayu',{t,mood:'senang',tutup:1,kiri:[-220,-90],kanan:[220,-90]}));at(760,1110,.94,()=>tokoh('rini',{t,mood:'senang',tutup:1,kiri:[-30-g,120],kanan:[30+g,120]}));meja(t,{g:1});penonton(t,{lompat:1});konfeti(t)},
k_kembali(t,u,d,m){latar('pintuRuang',pintuRuang);at(540,1180,mix(1.3,1.55,ease(u/d)),()=>tokoh('dir',{t,o:m,mood:'marah',look:[0,.1],kanan:[215,130]}))},
k_noda(t,u,d){const q=ease((u-.2)/.8);latar('rapat',rapat);at(460,1110,1.1,()=>tokoh(q<.35?'bayu':'kaus',{t,mood:q<.9?'biasa':'panik',look:[Math.sin(t*3),.3],kiri:q>.9?[-90,250]:undefined,kanan:q>.9?[90,250]:[210,120]}));at(mix(560,880,q),mix(1180,1060,q),mix(.95,.78,q),()=>{if(q>.35)jasObj()},.1+Math.sin(t*3)*.05);meja(t);penonton(t);if(u>1.5)balon(850,590,'SOTO?',(u-1.5)*3,72)},
k_telepon(t,u){sinar(t,'#8fd0ee','#78c0e4');const g=(t%.75)<.5?1:0;at(540+Math.sin(t*70)*7*g,980,back(u/.4)*1.15,()=>{R(-200,-370,400,740,'#3a2036',56,0);R(-176,-330,352,660,lin(0,-330,0,330,'#2b8f8a','#1b5f73'),30,0);c.save();c.beginPath();c.arc(0,-110,112,0,7);c.clip();kotak(-120,-230,240,240,'#ffd97a');at(0,-22,.5,()=>tokoh('darman',{t,mood:'senang'}));c.restore();c.lineWidth=9;c.strokeStyle='#fff';c.beginPath();c.arc(0,-110,112,0,7);c.stroke();T('Om Darman',0,58,62,'#fff');T('memanggil...',0,114,36,'#cfeeee');E(-88,236,48,48,'#ef5b4c',0);E(88,236,48,48,'#4fb867',0)},Math.sin(t*60)*.03*g);for(const q of[-1,1])if(g)for(let i=0;i<2;i++)L(`M${540+q*(300+i*60)} ${880-i*30}q${q*50} 100 0 ${200+i*60}`,15,'#fff')},
k_bicara(t,u,d,m){latar('laundry',laundry);at(560,1150,1.3,()=>tokoh('darman',{t,o:m,mood:'panik',look:[Math.sin(t*4),0],kiri:[-240,60+Math.sin(t*11)*26],kanan:[196,-90]}));at(560+1.3*214,1150-1.3*128,1,()=>R(-30,-70,60,140,'#3a2036',16,9),-.15);meja2()},
k_saku(t,u,d){latar('pintuRuang',pintuRuang);const w=u>1.5;at(540,1120,mix(1.25,1.42,ease(u/d)),()=>tokoh('dir',{t,mood:w?'kaget':'bingung',look:[0,1],kiri:[-140,240],kanan:[140,240]}));at(540,1400,1.15,jasObj);if(w){const z=(Math.sin(t*12)+1)*.5;c.globalAlpha=.5+z*.4;at(540,1270,1+z*.15,()=>{for(let i=0;i<10;i++)at(0,0,1,()=>P('M-14-60L0-210L14-60Z','#ffe36b',0),i*.628+t);E(0,0,64,64,'#fff8d0',0)});c.globalAlpha=1}},
akhir(t,u){sinar(t,'#24406b','#1d3459');at(540,1290,1.05*back(u/.4),()=>tokoh('bayu',{t,mood:TL.akhir?'senang':'panik',look:[Math.sin(t*3),0],kiri:[-235,-60+Math.sin(t*9)*10],kanan:[235,-60-Math.sin(t*9)*10]}));at(540,470,back((u-.15)*3),()=>label(TL.akhir||'BERSAMBUNG',0,0,TL.akhir?210:138,'#fff6e4',OUT,0),-.03);at(540,TL.akhir?680:640,back((u-.45)*3),()=>{label(TL.lanjut,0,0,84,'#ef5b4c','#fff',.02)})}
};
TOK.bersih=TOK.kaus;
function buka(t,p,masuk,m,u=0){latar('pintuRuang',pintuRuang);R(250,520,580,940,'#7f4a30',8,14);kotak(285,555,510,900,lin(0,555,0,1455,'#fff6cf','#ffe08a'));
 c.save();c.globalAlpha=.35*p;P('M285 1455L795 1455L1150 2130L-70 2130Z','#fff1b0',0);c.restore();
 if(p>0){c.save();if(!masuk)c.filter='brightness(0.12)';at(540,1010,masuk?1:.96,()=>tokoh(BK,{t,o:m,mood:m>.08?'biasa':'senang',look:[-.3,0],kiri:masuk?[-215,120+Math.sin(t*4)*10]:undefined}),0);c.restore()}
 if(!masuk&&p<1){c.save();c.beginPath();c.rect(285,555,510,900);c.clip();c.globalAlpha=1-p;kotak(285,555,510,900,'#fff6cf');c.globalAlpha=1;c.restore()}
 const w=510*(1-p)+70*p,s=60*p;P(`M285 555L${285+w} ${555-s}L${285+w} ${1455+s}L285 1455Z`,'#b26d49',12);if(p<.7){P(`M${285+w*.2} 640L${285+w*.8} ${640-s*.6}L${285+w*.8} 950L${285+w*.2} 950Z`,'#c98157',8);P(`M${285+w*.2} 1020L${285+w*.8} 1020L${285+w*.8} ${1360+s*.5}L${285+w*.2} 1360Z`,'#c98157',8)}E(285+w*.9,1000,20,24,'#e9c46a',8);
 if(masuk)penonton(t)}
// kamera: [zoom awal, zoom akhir, x,y pusat, getar]
const KAM={hook:[1.22,1.02,560,900,1],soto:[1,1.08,560,1000,0],jas:[1,1.04,540,950,0],satpam:[1,1.07,560,950,0],bingung:[1,1.1,540,900,0],rini:[1.02,1.07,560,950,0],rini2:[1,1.12,540,900,0],rapat:[1,1.08,560,1000,0],panik:[1.05,1.2,540,950,1],jawab:[1.05,1.14,540,950,0],hening:[1.08,1.08,540,1000,0],jenius:[1.25,1.05,540,900,0],tepuk:[1.02,1.07,540,1000,0],pintu:[1,1.12,540,950,0],direktur:[1.12,1.2,540,950,1],kembar:[1,1.05,540,950,0],siapa:[1,1.06,540,900,1],akhir:[1,1.03,540,950,0]};
function label(s,x,y,z,bg,fg,rot){c.font=`800 ${z}px Baloo`;const w=c.measureText(s).width+z*.62,h=z*1.12;at(x,y,1,()=>{const p=new Path2D(`M${-w/2} ${-h/2+8}L${-w/2+w*.3} ${-h/2}L${w/2} ${-h/2+5}L${w/2-7} ${h/2-4}L${w*.1} ${h/2+4}L${-w/2+8} ${h/2-2}Z`);c.save();c.translate(12,14);P(p,'rgba(40,15,45,.38)',0);c.restore();P(p,bg,0);T(s,0,z*.05,z,fg)},rot)}
function judul(u,end){const o=ease((end-u)*5);if(o<=0)return;c.globalAlpha=o;c.font='800 138px Baloo';const lx=Math.max(430,c.measureText(TL.judul[0]).width/2+86);label(TL.judul[0],mix(-700,lx,back(u*3+.55)),322,138,'#fff6e4',OUT,-.05);c.font='800 150px Baloo';label(TL.judul[1],mix(1800,548,back(u*3+.4)),484,Math.min(150,150*1000/(c.measureText(TL.judul[1]).width+93)),'#ef5b4c','#fff',.025);c.globalAlpha=1;pita(1650,o)}
function pita(y,o){c.globalAlpha=o;at(540,y,1,()=>{R(-330,-50,660,100,'#1f8f8a',50,0);R(-318,-38,390,76,'#fff6e4',38,0);c.font='800 54px Baloo';T(TL.seri,-122,5,Math.min(54,54*345/c.measureText(TL.seri).width),OUT);T(TL.part,196,5,52,'#fff')});c.globalAlpha=1}
const WR={narator:'#ef5b4c',bayu:'#d9782b',rini:'#1f8f8a',satpam:'#3b5fb0',direktur:'#8a4fb0',dir:'#8a4fb0',darman:'#3f8a4a',supir:'#c2571f',panitia:'#b8661e',dodi:'#d8343a',mak:'#b04a78',ibu:'#c2417a',bude:'#7a4fb0',pakde:'#2f7a5a'};
function teks(s,t){if(!s.words.length)return;const gs=[];let g=[];for(const w of s.words){if(g.length&&(g.length>=4||(g.map(x=>x[2]).join(' ')+w[2]).length>20||/[.!?]$/.test(g.at(-1)[2]))){gs.push(g);g=[]}g.push(w)}gs.push(g);
 let i=gs.findLastIndex(g=>t>=g[0][0]-.05);if(i<0||t>s.e+.3)return;g=gs[i];let z=84;c.font=`800 ${z}px Baloo`;const sp=22;let ws=g.map(w=>c.measureText(w[2]).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(g.length-1);if(tot>940){z*=940/tot;ws=ws.map(w=>w*940/tot);tot=940}
 at(540,1510,mix(.86,1,back((t-g[0][0]+.05)*7)),()=>{R(-tot/2-44,-62,tot+88,124,'rgba(40,15,45,.3)',34,0);R(-tot/2-44,-70,tot+88,124,'#fff6e4',34,0);let x=-tot/2;g.forEach((w,j)=>{const on=t>=w[0]-.03&&(j===g.length-1||t<g[j+1][0]-.03);if(on)R(x-13,-52,ws[j]+26,88,WR[s.who],20,0);T(w[2],x+ws[j]/2,-4,z,on?'#fff':OUT);x+=ws[j]+sp})})}
// logo kanal: kartu bersudut bulat, x dan y = sudut kiri atas
function logo(x,y,w){const h=w*LOGO.height/LOGO.width,p=new Path2D();p.roundRect(x,y,w,h,w*.1);c.save();c.clip(p);c.drawImage(LOGO,x,y,w,h);c.restore();c.lineWidth=5;c.strokeStyle='#fff6e4';c.stroke(p)}
function frame(n){const t=n/TL.fps,s=TL.shots.findLast(s=>t>=s.a)||TL.shots[0],u=t-s.a,d=s.b-s.a,m=s.who==='narator'?0:TL.mouth[n]||0,k=KAM[s.id]||[1,1.07,540,950,0],p=ease(s.id.endsWith('hook')||s.id==='jenius'?u*3:u/d),z=mix(k[0],k[1],p),sh=k[4]*Math.max(0,1-u*2.5)*22;
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,W,H);c.save();c.translate(k[2]+Math.sin(t*90)*sh,k[3]+Math.cos(t*77)*sh);c.scale(z,z);c.translate(-k[2],-k[3]);A[s.id](t,u,d,m>.12?m:0);c.restore();
 if(s.id.endsWith('hook'))judul(u,d);if(LBL[s.id])tag(...LBL[s.id],u-.1);teks(s,t);logo(44,88,232)}
let LOGO;
async function mulai(tl){TL=tl;const f=new FontFace('Baloo','url(Baloo2.ttf)',{weight:'400 800'});await f.load();document.fonts.add(f);LOGO=new Image();LOGO.src='logo.png';await LOGO.decode();const k=document.createElement('canvas');k.width=W;k.height=H;document.body.append(k);c=k.getContext('2d');window.K=k}
