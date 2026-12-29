"""naskah.json -> build/audio.wav + build/timeline.json (suara, musik, efek)"""
import asyncio,json,os,subprocess,hashlib
import numpy as np, edge_tts
SR=44100; FPS=30; os.makedirs('build/tts',exist_ok=True)
N=json.load(open('naskah.json')); rng=np.random.default_rng(7)
async def tts(text,v):
    key=hashlib.md5((text+json.dumps(v)).encode()).hexdigest()[:12]; f=f'build/tts/{key}'
    if not os.path.exists(f+'.json'):
        for i in range(12):
            try:
                a=b'';w=[]
                async for c in edge_tts.Communicate(text,**v,boundary='WordBoundary',proxy=os.environ.get('HTTPS_PROXY')).stream():
                    if c['type']=='audio':a+=c['data']
                    else:w.append([c['offset']/1e7,c['duration']/1e7,c['text']])
                assert a and w; break
            except Exception as e:
                print('ulang',i,type(e).__name__); await asyncio.sleep(2+i*2)
        else: raise SystemExit('suara gagal: '+text)
        open(f+'.mp3','wb').write(a); json.dump(w,open(f+'.json','w'))
    raw=subprocess.run(['ffmpeg','-v','error','-i',f+'.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    x=np.frombuffer(raw,np.float32).copy(); w=json.load(open(f+'.json'))
    on=np.where(abs(x)>.01)[0]; a=max(0,on[0]-int(.03*SR)); b=min(len(x),on[-1]+int(.08*SR))
    x=x[a:b]; x*= .1/np.sqrt((x[abs(x)>.01]**2).mean())
    return x,[[max(0,o-a/SR),d,t] for o,d,t in w]
def env(n,a,d): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
def note(f,dur,d=.18,k=(1,.4,.15)):
    n=int(dur*SR);t=np.arange(n)/SR
    return sum(g*np.sin(2*np.pi*f*(i+1)*t) for i,g in enumerate(k))*env(n,.004,d)
def noise(dur): return rng.standard_normal(int(dur*SR))
def lp(x,k): return np.convolve(x,np.ones(k)/k,'same')
def fx(name):
    if name=='pop': n=int(.12*SR);t=np.arange(n)/SR; return .5*np.sin(2*np.pi*(350*t+2500*t*t))*env(n,.002,.04)
    if name=='whoosh': x=lp(noise(.4),10); return .9*x*np.sin(np.linspace(0,np.pi,len(x)))**2
    if name=='boom': n=int(1.1*SR);t=np.arange(n)/SR; return .8*np.sin(2*np.pi*(48*t+6*(1-np.exp(-t*12))))*env(n,.003,.3)
    if name=='splash': x=lp(noise(.5),4); return .5*x*env(len(x),.01,.12)
    if name=='jangkrik':
        n=int(1.6*SR);t=np.arange(n)/SR; g=(np.sin(2*np.pi*28*t)>0)*((t%.55)<.3); return .07*np.sin(2*np.pi*4300*t)*lp(g.astype(float),200)
    if name=='tepuk':
        o=np.zeros(int(2.3*SR))
        for _ in range(230):
            c=noise(.03)-lp(noise(.03),3); c*=env(len(c),.0008,.006); i=int(rng.random()*(len(o)-len(c))); o[i:i+len(c)]+=c*rng.uniform(.05,.16)
        return o*np.minimum(1,np.linspace(6,0,len(o)))
    if name=='pintu':
        n=int(.7*SR);t=np.arange(n)/SR; f=260+90*np.sin(t*9)+120*t; return .12*np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*np.sin(np.linspace(0,np.pi,n))*(.6+.4*np.sin(2*np.pi*37*t))
    if name=='dramatis': return .3*sum(note(f,1.8,.7,(1,.6,.4,.3)) for f in (110,130.8,155.6,220))
FXS={'hook':[('boom',.0),('pop',.15)],'soto':[('whoosh',-.15),('splash',.75)],'jas':[('whoosh',-.15),('pop',.6)],'satpam':[('whoosh',-.15)],'bingung':[('pop',.1)],
 'rini':[('whoosh',-.15)],'rapat':[('whoosh',-.15)],'panik':[('boom',0)],'hening':[('jangkrik',.05)],'jenius':[('pop',0)],'tepuk':[('tepuk',-.1)],
 'pintu':[('pintu',.2)],'direktur':[('boom',0)],'kembar':[('whoosh',-.1),('pop',.7)],'siapa':[],'akhir':[('dramatis',-.35),('whoosh',-.1)]}
async def main():
    t=.12; shots=[];clips=[]
    for b in N['baris']:
        if b['who']:
            x,w=await tts(b['text'],N['suara'][b['who']]); d=len(x)/SR
            # tanda baca diambil dari naskah
            src=b['text'].split()
            words=[[t+o,t+o+du,src[i] if len(src)==len(w) else tx] for i,(o,du,tx) in enumerate(w)]
            clips.append((t,x)); 
        else: x=None;d=b['dur'];words=[]
        shots.append(dict(id=b['shot'],who=b['who'],a=t if shots else 0,s=t,e=t+d,words=words)); t+=d+b['jeda']
    for a,b in zip(shots,shots[1:]): a['b']=b['a']
    shots[-1]['b']=t; T=t; n=int(T*SR)+1; voice=np.zeros(n);sfx=np.zeros(n);mus=np.zeros(n)
    def add(buf,at,x):
        i=max(0,int(at*SR));x=x[:max(0,n-i)];buf[i:i+len(x)]+=x
    for at,x in clips: add(voice,at,x)
    for s in shots:
        for f,o in FXS.get(s['id'],[]): add(sfx,s['a']+o,fx(f))
    # musik: pizzicato jenaka asli, berhenti saat momen hening & pintu
    B=60/112; mel=[0,4,7,4, 9,7,4,None, 2,5,9,5, 7,None,4,2]; bas=[0,0,-3,-3,5,5,7,7]
    P={s['id']:s for s in shots}
    def on(t): return not(P['hening']['a']-.1<t<P['jenius']['a'] or t>P['pintu']['a']-.1)
    k=0;t=0
    while t<T:
        if on(t):
            m=mel[k%16]
            if m is not None: add(mus,t,.085*note(523.25*2**(m/12),.4,.1))
            if k%2==0: add(mus,t,.16*note(130.8*2**(bas[(k//2)%8]/12),.4,.16,(1,.3)))
            else: add(mus,t,.03*noise(.03)*env(int(.03*SR),.001,.01))
        k+=1;t+=B/2
    t=P['pintu']['a']
    while t<P['akhir']['a']-.3: add(mus,t,.2*note(82.4,.5,.2,(1,.5,.3)));add(mus,t+.22,.13*note(87.3,.4,.15,(1,.5,.3)));t+=.85
    # musik mengecil saat ada orang bicara
    e=lp((abs(voice)>.01).astype(float),int(.25*SR)); mix=voice*1.5+sfx*.55+mus*(1-.45*np.clip(e*2,0,1))
    mix=np.tanh(mix*1.1)*.9; pcm=(mix*32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-af','loudnorm=I=-15:TP=-1.5:LRA=11','-ar','48000','build/audio.wav'],input=pcm,check=True)
    F=int(T*FPS); m=[float(np.sqrt((voice[int(i*SR/FPS):int((i+1)*SR/FPS)]**2).mean())) for i in range(F)]
    json.dump(dict(T=T,F=F,fps=FPS,shots=shots,mouth=[round(min(1,v/.16),3) for v in m],judul=N['judul'],seri=N['seri'],eps=N['eps']),open('build/timeline.json','w'))
    print('durasi',round(T,1)); [print(s['id'],round(s['a'],2),round(s['b'],2),len(s['words'])) for s in shots]
asyncio.run(main())
