// Semua gambar dibuat dengan kode (canvas 2D). frame(t) menggambar satu detik tertentu.
const W=1080,H=1920,OUT='#17121f';let c,TL,S={};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,p)=>a+(b-a)*p,ease=x=>{x=cl(x);return x*x*(3-2*x)};
const back=x=>{x=cl(x);const k=1.9;return 1+(k+1)*(x-1)**3+k*(x-1)**2};
function P(d,fill,lw=9,st=OUT){const p=typeof d==='string'?new Path2D(d):d;if(fill){c.fillStyle=fill;c.fill(p)}if(lw){c.lineWidth=lw;c.strokeStyle=st;c.stroke(p)}return p}
function R(x,y,w,h,f,r=0,lw=9){const p=new Path2D();p.roundRect(x,y,w,h,r);return P(p,f,lw)}
function E(x,y,a,b,f,lw=9,rot=0){const p=new Path2D();p.ellipse(x,y,a,b,rot,0,7);return P(p,f,lw)}
function L(d,lw,st=OUT){P(d,null,lw,st)}
function at(x,y,s,f,rot=0,sy=s){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,sy);f();c.restore()}
function shade(p,f){c.save();c.clip(p);f();c.restore()}
function T(s,x,y,z,f,o){c.font=`800 ${z}px Baloo`;c.textAlign='center';c.textBaseline='middle';if(o){c.lineWidth=o;c.strokeStyle=OUT;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y)}
function lin(x0,y0,x1,y1,...s){const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((k,i)=>g.addColorStop(i/(s.length-1),k));return g}
const DK='rgba(25,10,45,.17)';
const TOK={
 bayu:{skin:'#e9b386',baju:'#8a5a34',kerah:'#6d4326',celana:'#2c3550',dalam:'#f7f3ea',dasi:'#e2483d',hair:'#241a1c'},
 dir:{skin:'#d9a077',baju:'#8a5a34',kerah:'#6d4326',celana:'#33302f',dalam:'#f7f3ea',dasi:'#2f6fb5',hair:'#a9abb5'},
 rini:{skin:'#f1c39b',baju:'#f0ece4',kerah:'#d8d2c6',celana:'#3c3a5c',hair:'#1f9c97'},
 satpam:{skin:'#c58a5e',baju:'#f3f4f7',kerah:'#d5d8e2',celana:'#1d2740',hair:'#1c1820'},
 kaus:{skin:'#e9b386',baju:'#fbfaf5',kerah:'#e4dfd2',celana:'#2c3550',hair:'#241a1c'}};
// tokoh; (0,0)=leher. o: mulut 0..1, mood, look[x,y], tangan kiri/kanan [x,y], t
function lengan(sx,sy,hx,hy,k,bend){const mx=(sx+hx)/2+bend,my=(sy+hy)/2+30,d=`M${sx} ${sy}Q${mx} ${my} ${hx} ${hy}`;c.lineCap='round';
 const a=Math.atan2(hy-my,hx-mx);E(hx+Math.cos(a)*34,hy+Math.sin(a)*34,31,29,k.skin,9);
 L(d,76);L(d,58,k.baju);L(`M${hx-Math.cos(a)*2} ${hy-Math.sin(a)*2}L${hx} ${hy}`,58,k.kerah)}
function tokoh(nm,o){const k=TOK[nm==='kaus'?'kaus':nm],t=o.t,br=Math.sin(t*3.1+(o.ph||0))*4,m=o.o||0,mood=o.mood||'biasa';
 const lk=o.look||[0,0],hk=o.kiri||[-190,350],hn=o.kanan||[190,350];c.lineJoin='round';c.lineCap='round';
 // kaki
 R(-112,380,100,470,k.celana,18);R(12,380,100,470,k.celana,18);P('M-125 850q0-45 60-45t62 45z','#1a1a22');P('M3 850q0-45 60-45t62 45z','#1a1a22');
 if(o.belakang)lengan(-120,75+br,hk[0],hk[1],k,-50);
 R(-34,-40,68,80,k.skin,10);
 const b=P(`M-60 ${8+br}Q-150 ${14+br}-152 ${95+br}L-140 430Q0 452 140 430L152 ${95+br}Q150 ${14+br} 60 ${8+br}Z`,k.baju);
 shade(b,()=>{c.fillStyle=DK;c.fillRect(55,0,120,470)});
 if(nm==='bayu'||nm==='dir'){P(`M-52 ${8+br}L0 ${205+br}L52 ${8+br}Z`,k.dalam,8);P(`M-16 ${18+br}L16 ${18+br}L22 ${120+br}L0 ${160+br}L-22 ${120+br}Z`,k.dasi,7);
  P(`M-60 ${6+br}L-92 ${70+br}L-60 ${90+br}L0 ${215+br}L-38 ${8+br}Z`,k.kerah,8);P(`M60 ${6+br}L92 ${70+br}L60 ${90+br}L0 ${215+br}L38 ${8+br}Z`,k.kerah,8);
  L(`M0 ${215+br}L0 436`,8);E(-20,285,9,9,'#e9c46a',5);E(-20,350,9,9,'#e9c46a',5);L('M-118 330L-62 330',8);L('M66 330L118 330',8);P(`M72 ${150+br}l44 0l-6 -24l-14 10l-12 -14l-8 14z`,'#f2c230',6)}
 if(nm==='kaus'){L(`M-50 ${10+br}Q0 ${55+br} 50 ${10+br}`,9);P(`M-70 ${130+br}q50-40 95-5q55 15 40 75q-12 60-60 45q-20 55-55 10q-60-10-45-65q-10-40 25-60z`,'#e0a02e',0);E(70,310+br,16,20,'#e0a02e',0);E(-85,300+br,12,16,'#e0a02e',0)}
 if(nm==='satpam'){L(`M0 ${20+br}L0 436`,7);R(-100,120+br,66,52,k.kerah,8,7);R(34,120+br,66,52,k.kerah,8,7);R(36,92+br,64,24,'#1d2740',4,5);T('SATPAM',68,105+br,14,'#fff');P(`M-68 88l8 14 16 2-12 11 3 16-15-8-15 8 3-16-12-11 16-2z`,'#f2c230',5);R(-142,392,284,38,'#1a1a22',6);R(-28,388,56,46,'#d6b04c',6,7)}
 if(nm==='rini'){L(`M0 ${120+br}L0 436`,7);R(55,235,62,80,'#fff',8,7);E(86,262,14,14,'#f1c39b',5);R(68,288,36,8,'#1f9c97',3,0)}
 if(!o.belakang)lengan(-124,75+br,hk[0],hk[1],k,-50);
 lengan(124,75+br,hn[0],hn[1],k,50);
 // kepala
 c.save();c.translate(0,-30);c.rotate((o.miring||0)+Math.sin(t*2.3+(o.ph||0))*.012+m*.02*Math.sin(t*9));c.translate(0,-155+br*.6-m*5);
 const sx=lk[0]*12,sy=lk[1]*8;
 if(nm==='rini'){P('M-205 20Q-215-215 0-218Q215-215 205 20Q215 170 150 235Q0 330-150 235Q-215 170-205 20Z',k.hair,10);
  L('M-120 205Q0 285 125 195',7,'#14746f');L('M-90 238Q10 290 90 236',6,'#14746f')}
 else{E(-186+sx*.4,15,34,42,k.skin);E(186+sx*.4,15,34,42,k.skin);L('M190 0q14 14 0 32',6)}
 const h=nm==='rini'?E(sx*.4,8,158,166,k.skin,9):E(0,0,186,178,k.skin,10);
 shade(h,()=>{c.fillStyle=DK;c.beginPath();c.rect(-300,-300,600,600);c.moveTo(152,-20);c.ellipse(-38,-20,190,190,0,0,7,true);c.fill('evenodd');if(mood==='panik'||mood==='kaget'){c.fillStyle='rgba(120,160,255,.20)';c.fillRect(-250,-250,500,240)}
  if(mood!=='panik'){c.fillStyle='rgba(240,90,80,.20)';for(const q of[-112,112]){c.beginPath();c.ellipse(q+sx,62,30,20,0,0,7);c.fill()}}});
 if(nm==='bayu'||nm==='kaus'||nm==='bersih'){const w=Math.sin(t*4)*4;P(`M-190 -10Q-215-130-120-178L${-105+w}-232L-58-198L${-20+w}-262L22-206L${78+w}-240L92-188L${150+w}-196L142-158Q212-110 190-10Q168-40 160-78Q120-62 95-105Q55-60 5-105Q-40-55-85-100Q-120-60-158-66Q-172-40-190-10Z`,k.hair,9);L('M-120-140Q-70-178-10-172',10,'#4b3638')}
 if(nm==='dir'){P('M-188 0Q-222-150-120-172Q-40-215 60-190Q210-170 188 0Q165-30 160-80Q70-70-20-128Q-90-70-160-78Q-160-30-188 0Z',k.hair,9);L('M-100-135Q-30-180 60-158',9,'#d5d7de')}
 if(nm==='satpam'){P('M-186-20Q-190-95-165-120L165-120Q190-95 186-20L160-60L-160-60Z',k.hair,8);P('M-200-100Q-230-230 0-245Q230-230 200-100Z','#1d2740');P('M-205-104Q0-150 205-104Q200-62 160-58Q0-100-160-58Q-200-62-205-104Z','#121a2e');E(0,-172,28,28,'#f2c230',7)}
 // mata
 const bl=(t*.37+(o.ph||0)*.31)%1<.035||((t*.37+(o.ph||0)*.31)%1>.5&&(t*.37+(o.ph||0)*.31)%1<.53),big=mood==='kaget'||mood==='panik'?1.18:1,ex=nm==='rini'?62:72;
 for(const q of[-1,1]){const x=q*ex+sx,y=-12+sy;if(bl||mood==='senang'&&o.tutup){L(`M${x-40} ${y+8}Q${x} ${mood==='senang'?y-34:y+26} ${x+40} ${y+8}`,10)}
  else{E(x,y,46*big,52*big,'#fff',8);const pr=mood==='panik'?13:22,jx=mood==='panik'?Math.sin(t*47+q)*3:0;E(x+lk[0]*20+jx,y+lk[1]*22,pr,pr*1.12,OUT,0);E(x+lk[0]*20-6+jx,y+lk[1]*22-8,pr*.33,pr*.33,'#fff',0);
   if(nm==='rini')L(`M${x+q*36} ${y-34}l${q*20}-14M${x+q*44} ${y-16}l${q*20}-6`,7)}
  // alis
  const by=y-(mood==='kaget'||mood==='panik'?88:mood==='marah'?56:74),an={biasa:-4,senang:-6,panik:-22,kaget:-10,marah:22,bingung:q<0?16:-14}[mood]||0;
  L(`M${x-q*36} ${by+an}Q${x} ${by-10} ${x+q*36} ${by-an}`,nm==='rini'?10:16,nm==='dir'?'#7d7f8a':OUT)}
 if(nm==='dir'){for(const q of[-1,1])E(q*ex+sx,-10+sy,62,62,null,10);L(`M${-12+sx} ${-14+sy}Q${sx} ${-26+sy} ${12+sx} ${-14+sy}`,9)}
 L(`M${sx*1.6-4} ${26+sy}q${lk[0]<0?-18:18} 22 -4 24`,8);
 const mx=sx*1.2,my=92+sy;
 if(m>.08){const a=34+m*16,h2=10+m*40;const p=E(mx,my,a,h2,'#6b1420',8);shade(p,()=>{E(mx,my+h2*.75,a*.8,h2*.6,'#ee6a6a',0);c.fillStyle='#fff';c.fillRect(mx-a,my-h2,a*2,Math.min(14,h2*.45))});P(p,null,8)}
 else if(mood==='senang')P(`M${mx-52} ${my-14}Q${mx} ${my+46} ${mx+52} ${my-14}Q${mx} ${my+2} ${mx-52} ${my-14}Z`,'#6b1420',8);
 else if(mood==='panik')L(`M${mx-50} ${my+4}q12-20 25 0t25 0t25 0t25 0`,9);
 else if(mood==='kaget'){E(mx,my+6,26,34,'#6b1420',8)}
 else if(mood==='marah')L(`M${mx-40} ${my+12}Q${mx} ${my-18} ${mx+40} ${my+12}`,9);
 else if(mood==='bingung')L(`M${mx-34} ${my+6}Q${mx} ${my-14} ${mx+36} ${my-4}`,9);
 else L(`M${mx-34} ${my}Q${mx} ${my+20} ${mx+34} ${my}`,9);
 if(nm==='satpam'||nm==='dir'){const f=nm==='dir'?'#c3c5cd':k.hair,u=m*5;P(`M${mx} ${50+sy-u}Q${mx-60} ${42+sy-u} ${mx-82} ${84+sy-u}Q${mx-35} ${88+sy-u} ${mx} ${70+sy-u}Q${mx+35} ${88+sy-u} ${mx+82} ${84+sy-u}Q${mx+60} ${42+sy-u} ${mx} ${50+sy-u}Z`,f,7)}
 if(mood==='panik')for(let i=0;i<3;i++){const p=(t*.8+i*.37)%1,x=[-140,128,168][i],y=-110+p*190;c.globalAlpha=1-p*.7;P(`M${x} ${y-24}Q${x+20} ${y+8} ${x} ${y+16}Q${x-20} ${y+8} ${x} ${y-24}Z`,'#8fd8ff',6);c.globalAlpha=1}
 c.restore();
}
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
function kaget(x,y,p){if(p<=0)return;at(x,y,back(p),()=>{for(const a of[-.5,0,.5])at(0,0,1,()=>P('M-9-20L-15-92L15-92L9-20Z','#ffd34d',7),a)})}
function balon(x,y,s,p,z=80){if(p<=0)return;at(x,y,back(p),()=>{E(0,0,130,92,'#fff',10);E(-95,110,24,20,'#fff',8);E(-130,160,13,11,'#fff',7);T(s,0,6,z,OUT)})}
// ---- adegan ---- u=detik sejak adegan mulai, d=lama, m=mulut pembicara
const A={
hook(t,u,d){latar('lobi',lobi);at(560,1130,1.12,()=>tokoh('bayu',{t,mood:'panik',look:[Math.sin(t*2.4),0],kiri:[-250,150+Math.sin(t*5)*14],kanan:[250,150-Math.sin(t*5)*14]}));kaget(560,690,(u-.3)*3)},
soto(t,u,d){latar('kamar',kamar);const h=u<.75;at(600,1080,1.05,()=>tokoh(h?'bersih':'kaus',{t,mood:h?'senang':'kaget',look:h?[-.6,.7]:[0,1],kiri:h?[-150,170]:[-240,110],kanan:h?[90,190]:[240,110]}));
 const q=ease((u-.55)/.3);at(mix(480,300,q),mix(1240,1480,q),1,()=>{P('M-95-20L95-20Q85 70 0 72Q-85 70-95-20Z','#fff',10);L('M-88 14L88 14',9,'#e2483d');E(0,-20,95,26,'#e0a02e',9);E(-20,-22,20,10,'#fff',4);if(h)for(let i=-1;i<2;i++)L(`M${i*38}-60q${14*Math.sin(t*4+i)}-24 0-48t0-44`,8,'rgba(255,255,255,.8)')},mix(0,-1.9,q));
 if(u>.6&&u<1.25)for(let i=0;i<11;i++){const p=(u-.6)/.65,a=i*.571;c.globalAlpha=1-p;E(570+Math.cos(a)*p*330,1220+Math.sin(a)*p*210+p*p*150,20,24,'#e0a02e',7);c.globalAlpha=1}},
jas(t,u){sinar(t,'#ffd97a','#ffcb52');const p=back(u/.5);at(540,940,1.55*p,()=>{L('M0-215q0-46 28-46t22 32q-8 22-50 34',11);P('M0-200L-190-100L190-100Z',null,13);P('M-60-150Q-190-120-205-60L-255 210L-165 232L-140 60L-150 330Q0 356 150 330L140 60L165 232L255 210L205-60Q190-120 60-150L0 40Z','#8a5a34',10);
 P('M-60-150L-100-70L-64-52L0 60L-34-140Z','#6d4326',8);P('M60-150L100-70L64-52L0 60L34-140Z','#6d4326',8);L('M0 60L0 342',8);E(-22,150,11,11,'#e9c46a',5);E(-22,230,11,11,'#e9c46a',5);P('M72 20l44 0l-6-24l-14 10l-12-14l-8 14z','#f2c230',6);L('M-128 220L-62 220M62 220L128 220',8)},Math.sin(t*2.2)*.05);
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
 if(u>.7)for(const x of[265,815])at(x,1240,mix(1.7,1,ease((u-.7)*4)),()=>{c.setLineDash([34,24]);c.lineDashOffset=-t*60;E(0,0,215,265,null,15);c.strokeStyle='#ffd34d';c.lineWidth=11;c.beginPath();c.ellipse(0,0,215,265,0,0,7);c.stroke();c.setLineDash([])});if(u>.9)at(540,560,back((u-.9)*3),()=>T('KEMBAR?!',0,0,150,'#ffd34d',30),-.05)},
siapa(t,u,d,m){latar('pintuRuang',pintuRuang);if(u<1.35){at(540,1210,1.5+u*.06,()=>tokoh('dir',{t,o:m,mood:'marah',look:[-.4,.2],kiri:[-240,60]}))}else{at(540+Math.sin(t*55)*5,1210,1.5,()=>tokoh('bayu',{t,mood:'panik',look:[.3,0],kiri:[-170,-20],kanan:[170,-20]}))}},
akhir(t,u){sinar(t,'#24406b','#1d3459');at(540,1290,1.05*back(u/.4),()=>tokoh('bayu',{t,mood:'panik',look:[Math.sin(t*3),0],kiri:[-235,-60+Math.sin(t*9)*10],kanan:[235,-60-Math.sin(t*9)*10]}));at(540,470,back((u-.15)*3),()=>T('BERSAMBUNG',0,0,158,'#ffd34d',32),-.03);at(540,640,back((u-.45)*3),()=>{R(-250,-52,500,104,'#e2483d',26,10);T('ke Part 2',0,5,70,'#fff')})}
};
TOK.bersih=TOK.kaus;
function buka(t,p,masuk,m,u=0){latar('pintuRuang',pintuRuang);R(250,520,580,940,'#7f4a30',8,14);kotak(285,555,510,900,lin(0,555,0,1455,'#fff6cf','#ffe08a'));
 c.save();c.globalAlpha=.35*p;P('M285 1455L795 1455L1150 2130L-70 2130Z','#fff1b0',0);c.restore();
 if(p>0){c.save();if(!masuk)c.filter='brightness(0.12)';at(540,1010,masuk?1:.96,()=>tokoh('dir',{t,o:m,mood:m>.08?'biasa':'senang',look:[-.3,0],kiri:masuk?[-215,120+Math.sin(t*4)*10]:undefined}),0);c.restore()}
 if(!masuk&&p<1){c.save();c.beginPath();c.rect(285,555,510,900);c.clip();c.globalAlpha=1-p;kotak(285,555,510,900,'#fff6cf');c.globalAlpha=1;c.restore()}
 const w=510*(1-p)+70*p,s=60*p;P(`M285 555L${285+w} ${555-s}L${285+w} ${1455+s}L285 1455Z`,'#b26d49',12);if(p<.7){P(`M${285+w*.2} 640L${285+w*.8} ${640-s*.6}L${285+w*.8} 950L${285+w*.2} 950Z`,'#c98157',8);P(`M${285+w*.2} 1020L${285+w*.8} 1020L${285+w*.8} ${1360+s*.5}L${285+w*.2} 1360Z`,'#c98157',8)}E(285+w*.9,1000,20,24,'#e9c46a',8);
 if(masuk)penonton(t)}
// kamera: [zoom awal, zoom akhir, x,y pusat, getar]
const KAM={hook:[1.22,1.02,560,900,1],soto:[1,1.08,560,1000,0],jas:[1,1.04,540,950,0],satpam:[1,1.07,560,950,0],bingung:[1,1.1,540,900,0],rini:[1.02,1.07,560,950,0],rini2:[1,1.12,540,900,0],rapat:[1,1.08,560,1000,0],panik:[1.05,1.2,540,950,1],jawab:[1.05,1.14,540,950,0],hening:[1.08,1.08,540,1000,0],jenius:[1.25,1.05,540,900,0],tepuk:[1.02,1.07,540,1000,0],pintu:[1,1.12,540,950,0],direktur:[1.12,1.2,540,950,1],kembar:[1,1.05,540,950,0],siapa:[1,1.06,540,900,1],akhir:[1,1.03,540,950,0]};
function judul(u,end){const o=ease((end-u)*5);if(o<=0)return;c.globalAlpha=o;at(540,330,mix(1.8,1,ease(u*7)),()=>{T(TL.judul[0],0,0,150,'#fff',38);T(TL.judul[1],0,138,158,'#ffd34d',38);T(TL.judul[0],0,0,150,'#fff');},-.03);c.globalAlpha=1;pita(1610,o)}
function pita(y,o){c.globalAlpha=o;const a=400,b=300;R(540-(a+b)/2,y-44,a+b,88,'#fff',20,9);const p=new Path2D();p.roundRect(540-(a+b)/2,y-44,a,88,[20,0,0,20]);P(p,'#e2483d',9);T(TL.eps,540-(a+b)/2+a/2,y+4,46,'#fff');T(TL.seri,540-(a+b)/2+a+b/2,y+4,50,OUT);c.globalAlpha=1}
const WR={narator:'#ffd34d',bayu:'#ffd34d',rini:'#7ff0dc',satpam:'#a8d4ff',direktur:'#ffb08a'};
function teks(s,t){if(!s.words.length)return;const gs=[];let g=[];for(const w of s.words){if(g.length&&(g.length>=4||(g.map(x=>x[2]).join(' ')+w[2]).length>20||/[.!?]$/.test(g.at(-1)[2]))){gs.push(g);g=[]}g.push(w)}gs.push(g);
 let i=gs.findLastIndex(g=>t>=g[0][0]-.05);if(i<0||t>s.e+.3)return;g=gs[i];let z=84;c.font=`800 ${z}px Baloo`;const sp=22;let ws=g.map(w=>c.measureText(w[2]).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(g.length-1);if(tot>940){z*=940/tot;ws=ws.map(w=>w*940/tot);tot=940}
 at(540,1475,mix(.82,1,back((t-g[0][0]+.05)*7)),()=>{let x=-tot/2;g.forEach((w,j)=>{T(w[2],x+ws[j]/2,0,z,'#fff',26);x+=ws[j]+sp});x=-tot/2;g.forEach((w,j)=>{const on=t>=w[0]-.03&&(j===g.length-1||t<g[j+1][0]-.03);T(w[2],x+ws[j]/2,0,z,on?WR[s.who]:'#fff');x+=ws[j]+sp})})}
function frame(n){const t=n/TL.fps,s=TL.shots.findLast(s=>t>=s.a)||TL.shots[0],u=t-s.a,d=s.b-s.a,m=s.who==='narator'?0:TL.mouth[n]||0,k=KAM[s.id],p=ease(s.id==='hook'||s.id==='jenius'?u*3:u/d),z=mix(k[0],k[1],p),sh=k[4]*Math.max(0,1-u*2.5)*22;
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,W,H);c.save();c.translate(k[2]+Math.sin(t*90)*sh,k[3]+Math.cos(t*77)*sh);c.scale(z,z);c.translate(-k[2],-k[3]);A[s.id](t,u,d,m>.12?m:0);c.restore();
 if(s.id==='hook')judul(u,d);teks(s,t);
 if(u<.1&&s.a>0&&!['hening','jenius','direktur'].includes(s.id)){c.globalAlpha=.55*(1-u/.1);kotak(0,0,W,H,'#fff');c.globalAlpha=1}}
async function mulai(tl){TL=tl;const f=new FontFace('Baloo','url(Baloo2.ttf)',{weight:'400 800'});await f.load();document.fonts.add(f);const k=document.createElement('canvas');k.width=W;k.height=H;document.body.append(k);c=k.getContext('2d');window.K=k}
