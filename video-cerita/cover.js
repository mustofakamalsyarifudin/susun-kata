// node cover.js -> Cover-Part1.jpg sampai Cover-Part4.jpg dan Cover-S2-Part1/2.jpg (isi penting di y 240-1680, aman untuk potongan 3:4 di grid)
const {chromium}=require('playwright'),fs=require('fs'),http=require('http');
const gambarCover=e=>{const C=e===15?1:e>100?e-100:0;
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
 const [w1,w2,j1,j2]={1:['#ffd97a','#ffcb52','DIKIRA','BOS BARU?!'],2:['#ef7a5b','#e5654a','JASNYA','KETAHUAN!'],3:['#8fd0ee','#78c0e4','SATU KANTOR','BOLOS!'],4:['#c3a5e6','#b08fdb','DIREKTUR ASLI','ITU SIAPA?!'],5:['#8fd0ee','#78c0e4','BOS BARU,','KELAS 3 SD?!'],6:['#ef7a9a','#e5688a','BOSNYA BOS','ITU SIAPA?!'],7:['#9ad9c8','#7cc9b6','SALAH KIRIM','KE KELUARGA!'],8:['#ef5b4c','#d94a3e','KETAHUAN','PAK BOS!'],9:['#ffd97a','#ffcb52','MENDADAK','ORANG DALAM!'],10:['#ffd3df','#ffb7c6','32 KIPAS','DEMI NIKAH!'],11:['#5a4f9a','#4d4388','KOS MURAH,','ATURAN ANEH!'],12:['#ef5b4c','#d94a3e','ISI PANCI','MAK IJAH!'],13:['#ffd97a','#ffcb52','BUDE LAWAN','MAK IJAH!'],14:['#8fd0ee','#78c0e4','JURI PALING','SIAL!'],24:['#f2a65a','#ea9a4a','RAMAI TAPI','BANGKRUT?!'],23:['#9ad9a8','#7fcb92','PROFESORNYA','AYAM?!'],22:['#ef7a9a','#e5688a','UTANG 1 JUTA','JADI 10?!'],21:['#f2a65a','#ea9a4a','JANGAN','KASIH KODE!'],20:['#ffd97a','#ffcb52','GURUNYA','ANAK SD?!'],19:['#c3a5e6','#b08fdb','MAK IJAH','KABUR?!'],18:['#8fd0ee','#78c0e4','CEO-NYA','ANAK SD?!'],17:['#ffd3df','#ffb7c6','UANGNYA','JADI DOBEL?!'],16:['#9ad9a8','#7fcb92','SATPAMNYA','AYAM?!'],15:['#ffd97a','#ffcb52','DIA JUALAN DI','ATAS GENTENGKU!'],102:['#8fd0ee','#78c0e4','BILANG KOPI','HARUS BAYAR?!'],103:['#ffd97a','#ffcb52','WARGA MAKAN','SEPATU LEVEL 5!'],104:['#9ad9c8','#7cc9b6','HURUF A','JADI ANGKA 4?!'],105:['#ffd97a','#ffcb52','KAMBINGNYA','PENYANYI?!'],106:['#8fd0ee','#78c0e4','FOTO SEBLAK','PALSU?!'],107:['#ef7a5b','#e5654a','NAMAKU','DIAMBIL!'],108:['#ffd97a','#ffcb52','FOTO ARTIS','DIKUMISIN?!'],109:['#c3a5e6','#b08fdb','MEREKNYA TIDUR','6 TAHUN?!'],110:['#9ad9a8','#7fcb92','PANCINYA','BERKUMIS?!']}[e];
 sinar(.3,w1,w2);
 ({1(){at(540,1290,1.32,()=>tokoh('bayu',{t:1,mood:'panik',look:[.2,0],kiri:[-205,190],kanan:[205,190]}));balon(920,900,'WC?',1,100)},
 2(){at(280,1300,1.05,()=>tokoh('bayu',{t:1,mood:'panik',look:[1,-.1],kiri:[-190,250],kanan:[80,280]}));at(775,1290,1.2,()=>tokoh('dir',{t:1,mood:'marah',look:[-1,.1],kiri:[-245,20],kanan:[190,280]}));},
 3(){kotak(-20,1280,1120,800,'#5a5a78');L('M-20 1280L1100 1280',10);for(let i=0;i<4;i++)R(60+i*290,1690,150,20,'#fff6e4',6,0);
  at(545,1290,.93,()=>odong(1,()=>[['rini',-385],['satpam',-215],['bayu',-45],['dir',115]].forEach(([n,x],i)=>at(x,-14,.48,()=>tokoh(n,{t:1,ph:i,mood:i>1?'panik':'senang',tutup:i<2,kiri:[-170,-70],kanan:[170,-70]})))));
  at(790,860,.78,kupon,.1);at(300,870,.8,()=>mobil(),-.05)},
 4(){[['bayu',190,'panik',1310],['darman',890,'panik',1310],['dir',540,'marah',1270]].forEach(([n,x,m,y])=>at(x,y,n==='dir'?1.12:.92,()=>tokoh(n,{t:1,jas:n==='darman'?JAS:0,mood:m,look:[(540-x)/350,0],kiri:[-190,270],kanan:[190,270]})));
  T('?',190,860,190,'#fff6e4',34);T('?',890,860,190,'#fff6e4',34)},
 5(){at(540,1290,1.02,()=>kursiBos(0));dod(540,1370,1.12,{t:1,mood:'senang',look:[.3,0],kiri:[-215,120],kanan:[150,-10]});at(790,1090,.62,eskrim,.12);lenganKursi(1330)},
 6(){at(540,1230,1.02,()=>kursiBos(0));P('M270 1650Q270 1330 540 1320Q810 1330 810 1650Z','#2a1730',12);E(540,1090,205,225,'#2a1730',12);T('?',540,1100,330,'#ffd34d',0);lenganKursi(1300);dod(170,1430,.6,{t:1,mood:'kaget',look:[1,-.5]});at(920,1390,.66,()=>tokoh('bayu',{t:1,mood:'panik',look:[-1,-.3]}))},
 7(){at(540,1270,1.25,()=>tokoh('bayu',{t:1,mood:'panik',look:[0,.9],kiri:[-110,160],kanan:[110,160]}));at(540,1420,1.25,()=>hp());[['ibu',130,900],['pakde',950,880],['bude',130,1230],['om',950,1210]].forEach(([n,x,y])=>foto(n,x,y,112));for(const[x,y]of[[250,800],[1010,790]])at(x,y,1,()=>{E(0,0,50,50,'#ef5b4c',9);T('!',0,4,76,'#fff')})},
 8(){surya(760,1130,1.05,{t:1,mood:'marah',look:[-.8,.3],kiri:[-190,240],kanan:[190,250]});at(290,1230,1.05,()=>tokoh('bayu',{t:1,mood:'panik',look:[1,-.2],kiri:[-190,250],kanan:[190,250]}));at(610,1390,1,()=>{R(-250,-150,500,300,'#8c2f45',18,13);R(-215,-120,430,240,'#fffdf4',8,8);T('CURHAT',0,-45,84,'#ef5b4c');T('BAYU',0,50,84,OUT)},-.05)},
 9(){at(170,1010,.95,()=>tokoh('satpam',{t:1,mood:'senang',look:[.8,0],kanan:[200,120]}));at(910,1010,.95,()=>tokoh('rini',{t:1,mood:'senang',look:[-.8,0],kiri:[-200,120]}));at(540,1260,1.2,()=>{tokoh('bayu',{t:1,mood:'panik',look:[0,-.3],kiri:[-190,250],kanan:[190,250]})});at(540,850,.95,()=>P('M-130 60L-150-60L-70 0L0-90L70 0L150-60L130 60Z','#ffd34d',13))},
 10(){for(const[x,y]of[[130,830],[380,770],[700,770],[950,830]])at(x,y,.75,()=>kipas(x));surya(540,1240,1.25,{t:1,mood:'panik',look:[0,.2],kiri:[-190,60],kanan:[190,60]});for(const[x,y]of[[150,1290],[930,1290]])at(x,y,.85,()=>kipas(y+x));},
 11(){at(760,1110,1.12,()=>tokoh('mak',{t:1,mood:'senang',look:[-.8,.2],kiri:[-190,250],kanan:[190,240]}));at(300,1250,1.08,()=>tokoh('bayu',{t:1,mood:'panik',look:[.9,-.2],kiri:[-190,250],kanan:[190,250]}));at(560,1400,.8,()=>panci(1))},
 12(){at(540,1190,1.2,()=>tokoh('bayu',{t:1,o:.9,mood:'panik',merah:.75,look:[0,-.2],kiri:[-205,-60],kanan:[205,-60]}));for(const q of[-1,1])at(540+q*290,960,1,()=>semburan(1.3),q*.9);at(540,1430,.72,()=>panci(1))},
 13(){kel('bude',220,1130,1.05,{t:1,mood:'marah',merah:.4,look:[1,0],kiri:[-190,240],kanan:[190,240]});mak(860,1130,1.05,{t:1,mood:'marah',look:[-1,0],kiri:[-190,240],kanan:[190,240]});at(540,1290,.98,()=>tokoh('bayu',{t:1,mood:'panik',look:[0,-.4],kiri:[-190,-60],kanan:[190,-60]}))},
 14(){kel('ibu',540,1010,.92,{t:1,mood:'marah',look:[0,.4]});kel('bude',190,1110,.92,{t:1,mood:'marah',look:[.9,.2]});mak(890,1110,.92,{t:1,mood:'marah',look:[-.9,.2]});at(540,1330,.95,()=>tokoh('bayu',{t:1,mood:'panik',look:[0,-.5],kiri:[-190,-60],kanan:[190,-60]}))},
 15(){coverCopas1()},
 16(){coverBank1()},
 17(){coverBank2()},
 18(){coverBank3()},
 19(){coverBank4()},
 20(){coverSekolah1()},
 21(){coverSekolah2()},
 22(){coverSekolah3()},
 23(){coverSekolah4()},
 24(){coverWarung1()},
 102(){coverCopas2()},
 103(){coverCopas3()},
 104(){coverCopas4()},
 105(){coverCopas5()},
 106(){coverCopas6()},
 107(){coverCopas7()},
 108(){coverCopas8()},
 109(){coverCopas9()},
 110(){coverCopas10()}})[e]();
 at(540,300,1,()=>{R(-190,-66,380,132,'#1f8f8a',66,12);T((C?'EP ':'PART ')+(C||(e>23?e-23:e>19?e-19:e>15?e-15:e>10?e-10:e>6?e-6:e>4?e-4:e)),0,6,96,'#fff')});
 logo(40,232,250);
 label(j1,540,455,j1.length>11?122:138,'#fff6e4',OUT,-.035);label(j2,540,625,j2.length>14?122:j2.length>10?150:166,'#ef5b4c','#fff',.02);
 at(540,1610,1,()=>{R(-250,-58,500,116,'#fff6e4',58,11);T(C?'KAMPUNG COPAS':e>23?'WARUNG MAK IJAH':e>19?'SEKOLAH MAK IJAH':e>15?'BANK MAK IJAH':e>10?'KOS MAK IJAH':e>6?'GRUP KELUARGA':e>4?'SALAH JAS 2':'SALAH JAS',0,6,e>19&&!C?50:e>14?58:e>6?62:e>4?74:82,OUT)});
 return K.toDataURL('image/jpeg',.94).slice(23)};
(async()=>{const sv=http.createServer((q,r)=>{const f=q.url.slice(1);if(!['gambar.html','gambar.js','part3.js','part124.js','musim2.js','grup.js','kos.js','copas.js','bank.js','sekolah.js','warung.js','copas2.js','copas3.js','copas4.js','copas5.js','copas6.js','copas7.js','copas8.js','copas9.js','copas10.js','Baloo2.ttf','logo.png'].includes(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':f.endsWith('png')?'image/png':'font/ttf');r.end(fs.readFileSync(f))}).listen(0);
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(`http://localhost:${sv.address().port}/gambar.html`);await p.evaluate(()=>mulai({}));
for(const e of process.argv[2]?process.argv.slice(2).map(Number):[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,102,103,104,105,106,107,108,109,110])fs.writeFileSync(e>100?`Cover-Copas-Ep${e-100}.jpg`:e>23?`Cover-Warung-Part${e-23}.jpg`:e>19?`Cover-Sekolah-Part${e-19}.jpg`:e>15?`Cover-Bank-Part${e-15}.jpg`:e>14?`Cover-Copas-Ep${e-14}.jpg`:e>10?`Cover-Kos-Part${e-10}.jpg`:e>6?`Cover-Grup-Part${e-6}.jpg`:e>4?`Cover-S2-Part${e-4}.jpg`:`Cover-Part${e}.jpg`,Buffer.from(await p.evaluate(gambarCover,e),'base64'));await b.close();sv.close()})();
