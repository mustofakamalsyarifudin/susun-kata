// node render.js 1 -> build/ep1/video.mp4 | node render.js 1 foto 1.2 5 -> build/ep1/foto-*.jpg
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),{spawn,execFileSync}=require('child_process');
const D='build/ep'+process.argv[2]+'/',tl=JSON.parse(fs.readFileSync(D+'timeline.json')),N=4;
(async()=>{const sv=http.createServer((q,r)=>{const f=q.url.slice(1);if(!['gambar.html','gambar.js','part3.js','part124.js','musim2.js','grup.js','kos.js','Baloo2.ttf','logo.png'].includes(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':f.endsWith('png')?'image/png':'font/ttf');r.end(fs.readFileSync(f))}).listen(0);
const buka=async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(`http://localhost:${sv.address().port}/gambar.html`);await p.evaluate(t=>mulai(t),tl);return[b,p]};
const amb=(p,a,n,q)=>p.evaluate(([a,n,q])=>{const o=[];for(let i=a;i<a+n;i++){frame(i);o.push(K.toDataURL('image/jpeg',q).slice(23))}return o},[a,n,q]);
if(process.argv[3]==='foto'){const[b,p]=await buka();for(const s of process.argv.slice(4))fs.writeFileSync(D+`foto-${String(Math.round(s*100)).padStart(5,'0')}.jpg`,Buffer.from((await amb(p,Math.round(s*tl.fps),1,.9))[0],'base64'));await b.close()}
else{const L=Math.ceil(tl.F/N);await Promise.all([...Array(N).keys()].map(async w=>{const[b,p]=await buka(),f=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',tl.fps,'-i','-','-c:v','libx264','-preset','veryfast','-threads','1','-crf','17','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',D+`p${w}.mp4`],{stdio:['pipe','inherit','inherit']});
 for(let i=w*L;i<Math.min(tl.F,(w+1)*L);i+=10)for(const s of await amb(p,i,Math.min(10,Math.min(tl.F,(w+1)*L)-i),.93))if(!f.stdin.write(Buffer.from(s,'base64')))await new Promise(r=>f.stdin.once('drain',r));
 f.stdin.end();await new Promise(r=>f.on('close',r));await b.close()}));
fs.writeFileSync(D+'l.txt',[...Array(N).keys()].map(i=>`file p${i}.mp4`).join('\n'));execFileSync('ffmpeg',['-v','error','-y','-f','concat','-i',D+'l.txt','-i',D+'audio.wav','-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',D+'video.mp4'])}
sv.close()})();
