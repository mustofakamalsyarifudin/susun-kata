// node cover-utama.js -> Cover-Utama-Kampung-Copas.jpg (1080x1920) , -Lebar.jpg (1920x1080), -Instagram.jpg (1080x1440)
const {chromium}=require('playwright'),fs=require('fs'),http=require('http');
const gambar=lebarnya=>{
 K.width=lebarnya===1?1920:1080;K.height=lebarnya===1?1080:lebarnya===2?1440:1920;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.lineJoin=c.lineCap='round';
 const N=[-190,240],M=[190,240],orang=(n,x,y,s,o)=>pn(n,x,y,s,{t:1,mood:'senang',look:[0,0],kiri:N,kanan:M,...o});
 // judul: COPAS punya salinan di belakangnya, seperti hasil tempel
 const judul=()=>{label('KAMPUNG',0,-128,158,'#fff6e4',OUT,-.035);
  c.globalAlpha=.45;label('COPAS',64,140,236,'#5b79c9','#fff',.02);c.globalAlpha=.75;label('COPAS',32,110,236,'#ffd34d','#fff',.02);c.globalAlpha=1;label('COPAS',0,80,236,'#ef5b4c','#fff',.02)};
 const slogan=(x,y,s)=>at(x,y,s,()=>{R(-440,-56,880,112,'#1f8f8a',56,11);T('AWAS, NAMAMU DITIRU TETANGGA!',0,5,52,'#fff')});
 const barisan=()=>{ // titik nol = tengah kaki barisan depan
  orang('gercep',-425,-800,.62,{jas:{},look:[.5,.2]});orang('kadus',-145,-815,.62,{mood:'kaget',look:[.2,.4]});orang('dimas',140,-800,.62,{look:[-.2,.4]});orang('jepret',430,-815,.62,{mood:'marah',look:[-.6,.3]});
  orang('nini',0,-570,.62,{look:[0,.4]});
  at(-320,0,1,()=>orang('rara',0,-410,.8,{mood:'marah',merah:.35,o:.6,look:[.8,0],kanan:[215,-20]}));
  orang('ojat',320,-410,.8,{look:[-.5,-.1],kiri:[-215,-40]});
  kbgBaca7(0,-330,.56,1,{datar:1,look:[0,.1]});at(6,-118,.36,()=>berita7(1),-.05)};
 if(lebarnya===2){c.translate(0,-240);kampung();c.setTransform(1,0,0,1,0,0);sinarL();c.translate(0,-240)}
 if(lebarnya===1){at(960,-390,1,()=>{c.translate(-540,0);kampung()});for(const q of[-1,1])at(960+q*1500,-390,1,()=>{c.translate(-540,0);kampung()});
  sinarL();at(470,440,.92,judul);slogan(480,790,.92);logo(60,40,250);at(1425,1035,.9,barisan)}
 else{if(!lebarnya){kampung();sinarL()}at(540,960,lebarnya?.87:.92,()=>{c.translate(-540,-977);logo(435,206,210);at(525,548,.9,judul);at(540,1610,.82,barisan);slogan(540,1690,.98)})} // muat di potongan 3:4 (y 240-1680)
 function sinarL(){const g=c.createRadialGradient(K.width*(lebarnya===1?.27:.5),K.height*(lebarnya===1?.4:.27),50,K.width*(lebarnya===1?.27:.5),K.height*(lebarnya===1?.4:.27),760);g.addColorStop(0,'rgba(255,240,190,.95)');g.addColorStop(1,'rgba(255,240,190,0)');c.fillStyle=g;c.fillRect(0,0,K.width,K.height)}
 return K.toDataURL('image/jpeg',.94).slice(23)};
(async()=>{const ada=fs.readdirSync('.').filter(f=>/\.(js|html|ttf|png)$/.test(f));
const sv=http.createServer((q,r)=>{const f=q.url.slice(1);if(!ada.includes(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':f.endsWith('png')?'image/png':'font/ttf');r.end(fs.readFileSync(f))}).listen(0);
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(`http://localhost:${sv.address().port}/gambar.html`);await p.evaluate(()=>mulai({}));
for(const l of[0,1,2])fs.writeFileSync(`Cover-Utama-Kampung-Copas${['','-Lebar','-Instagram'][l]}.jpg`,Buffer.from(await p.evaluate(gambar,l),'base64'));await b.close();sv.close()})();
