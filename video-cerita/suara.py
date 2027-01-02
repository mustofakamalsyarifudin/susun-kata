"""python suara.py 1  ->  naskah1.json menjadi build/ep1/audio.wav + timeline.json"""
import asyncio,json,os,subprocess,hashlib,sys
import numpy as np
SR=44100; FPS=30; EP=sys.argv[1]; D=f'build/ep{EP}'; os.makedirs('build/tts',exist_ok=True); os.makedirs(D,exist_ok=True)
N=json.load(open(f'naskah{EP}.json')); rng=np.random.default_rng(7)
_st=None
def supertonic(text,v):
    # Supertonic 3: suara terbuka (OpenRAIL-M), berjalan di komputer sendiri
    global _st
    if _st is None:
        from supertonic import TTS; _st=TTS()
    w,_=_st.synthesize(text,voice_style=_st.get_voice_style(v['st']),lang='id',speed=v['speed'],total_steps=12); w=w[0]; q=v.get('nada',1)
    if q!=1: w=np.interp(np.arange(0,len(w)-1,q),np.arange(len(w)),w)  # nada <1 lebih berat, >1 lebih kecil
    return w.astype(np.float32)
def waktu_kata(text,x):
    # perkiraan waktu tiap kata: potong di jeda tanda baca, lalu bagi menurut panjang kata
    h=int(.01*SR); e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x),h)])<.012*abs(x).max()*3
    W=text.split(); B=[[]]
    for w in W:
        B[-1].append(w)
        if w[-1] in ',.?!': B.append([])
    B=[b for b in B if b]; on=np.where(~e)[0]; a,b=on[0],on[-1]+1; G=[]; i=a
    while i<b:
        j=i
        while j<b and e[j]: j+=1
        if j-i>=6: G.append((j-i,i,j))
        i=max(j,i+1)
    G=sorted(sorted(G,reverse=True)[:len(B)-1],key=lambda g:g[1]); o=[]
    if len(G)<len(B)-1: B=[W]; G=[]
    for k,q in enumerate(B):
        p0=a if k==0 else G[k-1][2]; p1=b if k==len(B)-1 else G[k][1]; n=sum(len(w)+1.5 for w in q); t=p0
        for w in q: d=(p1-p0)*(len(w)+1.5)/n; o.append([t*.01,d*.01*.95,w]); t+=d
    return o
async def tts(text,v):
    key=hashlib.md5((text+json.dumps(v)).encode()).hexdigest()[:12]; f=f'build/tts/{key}'
    if 'st' in v and not os.path.exists(f+'.json'):
        x=supertonic(text,v); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','192k',f+'.mp3'],input=x.tobytes(),check=True); json.dump(waktu_kata(text,x),open(f+'.json','w'))
    if not os.path.exists(f+'.json'):
        import edge_tts
        for i in range(25):
            try:
                a=b'';w=[]
                async for c in edge_tts.Communicate(text,**v,boundary='WordBoundary',proxy=os.environ.get('HTTPS_PROXY')).stream():
                    if c['type']=='audio':a+=c['data']
                    else:w.append([c['offset']/1e7,c['duration']/1e7,c['text']])
                assert a and w; break
            except Exception as e:
                print('ulang',i,type(e).__name__); await asyncio.sleep(1+min(i,5))
        else: raise SystemExit('suara gagal: '+text)
        open(f+'.mp3','wb').write(a); json.dump(w,open(f+'.json','w'))
    raw=subprocess.run(['ffmpeg','-v','error','-i',f+'.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    x=np.frombuffer(raw,np.float32).copy(); w=json.load(open(f+'.json'))
    on=np.where(abs(x)>.01)[0]; a=max(0,on[0]-int(.03*SR)); b=min(len(x),on[-1]+int(.08*SR))
    x=x[a:b]; x*= .1/np.sqrt((x[abs(x)>.01]**2).mean())
    w=[[max(0,o-a/SR),d,t] for o,d,t in w]
    mx=N.get('jeda_dalam')
    if mx:  # rapatkan hening di tengah kalimat menjadi paling lama mx detik
        h=int(.01*SR); q=[np.sqrt((x[i:i+h]**2).mean())<.006 for i in range(0,len(x),h)]; pot=[]; i=0
        while i<len(q):
            j=i
            while j<len(q) and q[j]: j+=1
            if (j-i)*.01>mx and i>0 and j<len(q): m=int((j-i-mx*100)/2); c=(i+j)//2; pot.append(((c-m)*h,(c+m)*h))
            i=max(j,i+1)
        w=[[o-sum(max(0,min(o*SR,b)-p)/SR for p,b in pot),d,t] for o,d,t in w]
        f=int(.004*SR)
        for p,b in reversed(pot):
            if b-p>2*f: x=np.concatenate([x[:p-f],x[p-f:p]*np.linspace(1,0,f)+x[b-f:b]*np.linspace(0,1,f),x[b:]])
    return x,w
def env(n,a,d): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
def note(f,dur,d=.18,k=(1,.4,.15)):
    n=int(dur*SR);t=np.arange(n)/SR
    return sum(g*np.sin(2*np.pi*f*(i+1)*t) for i,g in enumerate(k))*env(n,.004,d)
def noise(dur): return rng.standard_normal(int(dur*SR))
def lp(x,k):  # rata-rata bergerak; jumlah berjalan supaya cepat untuk k besar
    if len(x)<k or k<200: return np.convolve(x,np.ones(k)/k,'same')
    C=np.concatenate([[0],np.cumsum(x)]); i=np.arange(len(x))+(k-1)//2+1
    return (C[np.minimum(i,len(x))]-C[np.maximum(i-k,0)])/k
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
    if name=='ketuk': n=int(.16*SR);t=np.arange(n)/SR; return .9*(np.sin(2*np.pi*170*t)+.5*np.sin(2*np.pi*390*t))*env(n,.001,.03)
    if name=='pintu':
        n=int(.7*SR);t=np.arange(n)/SR; f=260+90*np.sin(t*9)+120*t; return .12*np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*np.sin(np.linspace(0,np.pi,n))*(.6+.4*np.sin(2*np.pi*37*t))
    if name=='sobek': x=noise(.55); return .55*x*np.repeat(rng.random(len(x)//220+1),220)[:len(x)]*np.linspace(.4,1,len(x))**2
    if name=='lari':
        o=np.zeros(int(1.9*SR))
        for i in range(17): x=lp(noise(.05),25)*env(int(.05*SR),.001,.015)*2.2;j=int(i*.108*SR);o[j:j+len(x)]+=x
        return o
    if name=='klakson': return np.concatenate([.16*note(f,.22,.3,(1,.7,.5,.3)) for f in (440,554)])
    if name=='bruk': x=lp(noise(.5),30)*env(int(.5*SR),.002,.08)*5; return x+np.pad(fx('boom'),(0,0))[:len(x)]*.8
    if name=='sorak':
        n=int(1.6*SR);t=np.arange(n)/SR; return .05*sum(np.sin(2*np.pi*f*(1+.04*np.sin(2*np.pi*(3+i)*t))*t)*np.sin(np.pi*t/1.6)**.5 for i,f in enumerate((330,392,494,587,659)))+fx('tepuk')[:n]*.8
    if name=='detik': return np.concatenate([np.pad(.3*note(f,.04,.01,(1,.6,.8)),(0,int(.4*SR))) for f in (1800,1400,1800,1400)])
    if name=='ting': return .22*sum(note(f,.9,.3) for f in (1046.5,1318.5,1568))
    if name=='dering': n=int(1.5*SR);t=np.arange(n)/SR; return .13*np.sin(2*np.pi*np.where((t*16)%2<1,880,1108)*t)*((t%.75)<.5)
    if name=='petok':  # ayam: petok petok petoook
        o=[]
        for dr,f0,f1 in((.09,620,480),(.09,640,480),(.42,560,900)):
            n=int(dr*SR); f=np.linspace(f0,f1,n)*(1+.03*np.sin(np.arange(n)/SR*2*np.pi*32)); y=np.cumsum(f)/SR*2*np.pi
            o+=[.2*sum(np.sin(y*k)/k for k in(1,2,3,4))*np.sin(np.linspace(0,np.pi,n))**.6,np.zeros(int(.07*SR))]
        return np.concatenate(o)
    if name=='uap': x=noise(.9)-lp(noise(.9),6); return .16*x*np.sin(np.linspace(0,np.pi,len(x)))
    if name=='kertas': x=noise(.45); return .12*x*(np.repeat(rng.random(len(x)//900+1),900)[:len(x)]>.5)
    if name=='dramatis': return .3*sum(note(f,1.8,.7,(1,.6,.4,.3)) for f in (110,130.8,155.6,220))
FXS={'hook':[('boom',.0),('pop',.15)],'soto':[('whoosh',-.15),('splash',.75)],'jas':[('whoosh',-.15),('pop',.6)],'satpam':[('whoosh',-.15)],'bingung':[('pop',.1)],
 'rini':[('whoosh',-.15)],'rapat':[('whoosh',-.15)],'panik':[('boom',0)],'hening':[('jangkrik',.05)],'jenius':[('pop',0)],'tepuk':[('tepuk',-.1)],
 'pintu':[('pintu',.2)],'direktur':[('boom',0)],'kembar':[('whoosh',-.1),('pop',.7)],'siapa':[],'k_hook':[('boom',0),('pop',.2)],'k_siapa':[('whoosh',-.12)],'k_ngaku':[('whoosh',-.12)],'k_kaget':[('boom',0)],'k_sibuk':[('kertas',.2),('kertas',1.4)],'k_tanya':[('whoosh',-.12)],'k_pinjam':[('whoosh',-.12)],
 'k_siapa2':[('pop',0)],'k_marah':[('uap',1.3)],'k_laundry':[('whoosh',-.12)],'k_darman':[('pop',.1),('pop',2.7)],'k_periksa':[('whoosh',-.12)],'k_kertas':[('kertas',.3),('pop',.9)],'k_hening':[('jangkrik',.1)],'k_tulisan':[('boom',0)],
 'k_sama':[('pop',.6)],'k_asisten':[('whoosh',-.12),('pop',.3)],'k_tepuk':[('tepuk',-.1)],'k_kembali':[('boom',0)],'k_noda':[('whoosh',.1),('pop',1.3)],'k_telepon':[('dering',0),('dering',1.6)],'k_bicara':[('whoosh',-.12)],'k_saku':[('boom',.1)],
 'p_hook':[('boom',0),('pop',.2)],'p_mobil':[('ting',.1),('klakson',.7)],'p_nomor':[('kertas',0)],'p_layar':[('pop',.9)],'p_menang':[('ting',0)],'p_diam':[('jangkrik',.9)],'p_jassaya':[('whoosh',0)],'p_enakaja':[('boom',0)],
 'p_masuk':[('pintu',.1)],'p_utang':[('kertas',.1)],'p_tiga':[('pop',.2),('pop',.6),('pop',1)],'p_empat':[('pop',.1)],'p_tarik':[('kertas',.2),('kertas',.9)],'p_sobek':[('sobek',0),('boom',.35)],'p_nengok':[('pop',.1)],
 'p_selotip':[('sobek',.9)],'p_balik':[('whoosh',.3)],'p_syarat':[('boom',.1)],'p_jam':[('detik',.1)],'p_lari':[('lari',.1)],'p_odong':[('klakson',1.3)],'p_sampai':[('whoosh',0)],'p_orang':[('boom',.2)],'p_darman':[('boom',0)],'p_kembar':[('kertas',.2)],
 'q_alarm':[('dering',0)],'q_pinjam':[('lari',0)],'q_boleh':[('pop',.1)],'q_lap':[('kertas',.2),('kertas',1.1)],'q_uang':[('ting',.2)],'q_odong':[('klakson',.3)],'q_supir':[('pop',.2)],'q_tarik':[('whoosh',0),('lari',.1)],
 'q_ruang':[('whoosh',0)],'q_kursi':[('pop',.4)],'q_lihat':[('pop',.2)],'q_nulis':[('kertas',1.2)],'q_nota':[('pop',.3)],'q_bangga':[('ting',.4)],'r_tanaman':[('splash',.4),('pop',1.7)],'r_sewa':[('pop',.8)],'r_lama':[('detik',.4)],'r_naik':[('ting',.5)],
 'z_hook':[('boom',0),('pop',.2)],'z_balik':[('whoosh',.2),('boom',1)],'z_darman':[('boom',0)],'z_bolong':[('sobek',.9)],'z_lemas':[('jangkrik',0)],'z_ingat':[('ting',.2)],'z_lap':[('kertas',.2)],'z_kertas':[('kertas',.2)],'z_asli':[('ting',0)],
 'z_menang':[('sorak',.1)],'z_dorong':[('whoosh',.2)],'z_jatuh':[('bruk',1.0)],'z_mainan':[('klakson',1.2)],'z_noda':[('pop',.8)],'z_marah':[('boom',0)],'z_klakson':[('klakson',.7),('klakson',1.3)],'z_supir':[('pop',.1)],'z_kartu':[('kertas',.1),('boom',.9)],
 'z_hening':[('jangkrik',0)],'z_hilang':[('pop',1),('pop',1.35),('pop',1.7)],'z_nengok':[('whoosh',0)],'z_umur':[('pop',.3)],'z_pakai':[('ting',.6)],'z_bolos':[('boom',0)],'z_kabur':[('lari',.1)],'z_kru':[('klakson',.2)],'z_gaji':[('ting',.3)],'z_adek':[('pop',.1)],
 's_hook':[('boom',0),('pop',.2)],'s_odong':[('klakson',.3)],'s_hendra':[('uap',.6),('uap',1.9)],'s_usir':[('whoosh',0)],'s_mak':[('pop',.2)],'s_datang':[('pintu',.1)],'s_topi':[('ting',.2)],'s_takut':[('pop',.3)],'s_berani':[('jangkrik',.4)],'s_catat':[('kertas',.8)],
 's_kursi':[('pop',.3)],'s_mikir':[('detik',.3)],'s_eskrim':[('ting',0)],'s_hening':[('jangkrik',.05)],'s_jual':[('pop',.3)],'s_antre':[('whoosh',0)],'s_kertas':[('kertas',.5),('boom',1.6)],'s_kerja':[('kertas',.2),('kertas',.9),('kertas',1.6)],'s_pr':[('kertas',0),('boom',1.8)],'s_surya':[('ting',.2)],'s_pucat':[('boom',1.1)],'s_pemilik':[('boom',0)],'s_mana':[('pop',0)],
 't_hook':[('boom',0),('pop',.2)],'t_cuma':[('ting',.3)],'t_umur':[('pop',.2)],'t_awet':[('pop',.1)],'t_aturan':[('pop',.3)],'t_perosotan':[('whoosh',.3)],'t_tidur':[('dering',0)],'t_kuda':[('lari',.1)],'t_untung':[('ting',.5)],'t_surat':[('kertas',.2)],'t_nengok':[('jangkrik',0)],'t_pintu':[('pintu',.2)],'t_cumamak':[('pop',.1)],
 't_nenek':[('lari',.1)],'t_diam':[('jangkrik',0)],'t_jas':[('whoosh',0)],'t_lemas':[('bruk',.9)],'t_ternyata':[('boom',.2),('ting',1.2)],'t_nota':[('kertas',.1)],'t_nyuruh':[('boom',0)],'t_tunjuk':[('whoosh',.1),('boom',.5)],'t_goreng':[('uap',.3),('uap',1.5)],'t_darman':[('splash',.4)],'t_dodi':[('ting',.2)],'t_basah':[('pop',0),('splash',1)],
 'g_hook':[('boom',0),('pop',.2)],'g_lembur':[('detik',.3)],'g_kesal':[('uap',.3)],'g_ketik':[('pop',.2),('pop',.5),('pop',.8)],'g_pesan':[('pop',.1)],'g_kirim':[('whoosh',.2),('ting',.7)],'g_salah':[('boom',1.0)],'g_grup':[('pop',.1)],'g_diam':[('jangkrik',0)],'g_hapus':[('whoosh',0)],'g_saya':[('pop',.3),('boom',.9)],'g_hilang':[('pop',.8)],
 'g_ibu':[('ting',-.1)],'g_bude':[('ting',-.1)],'g_stiker':[('pop',.2),('pop',.5),('pop',.8),('pop',1.1),('pop',1.4),('pop',1.7)],'g_pakde':[('ting',-.1)],'g_darman':[('ting',-.1)],'g_heboh':[('dering',0)],'g_nama':[('ting',-.1)],'g_jangan':[('boom',0)],'g_telat':[('whoosh',.3)],'g_suara':[('boom',0)],'g_nomor':[('pop',.9)],'g_ngetik':[('detik',.1)],'g_balas':[('ting',-.1),('boom',.1)],'g_foto':[('pop',.4)],'g_bos':[('boom',0)],'g_kok':[('whoosh',0)],'g_semua':[('kertas',.2)],'g_lupa':[('pop',0)],
 'h_hook':[('boom',0),('pop',.2)],'h_malam':[('detik',.2)],'h_pagi':[('pintu',.1)],'h_duduk':[('boom',0)],'h_buku':[('kertas',.2),('kertas',.9)],'h_minyak':[('kertas',-.1)],'h_burung':[('kertas',-.1),('pop',1.2)],'h_diam':[('jangkrik',0)],'h_ganti':[('ting',.6)],'h_ingat':[('ting',.2)],'h_kursi':[('pop',.2),('pop',1.2)],'h_kabul':[('ting',.6)],'h_kipas':[('whoosh',0)],'h_merah':[('uap',.4)],
 'h_nabung':[('ting',.2)],'h_pintu':[('pintu',.2)],'h_bekal':[('ting',0)],'h_bude':[('boom',0)],'h_pakde':[('dramatis',0)],'h_makan':[('kertas',.2),('kertas',.8),('kertas',1.4)],'h_foto':[('ting',0)],'h_cekrek':[('ting',.1),('whoosh',1.2)],'h_lihat':[('jangkrik',.6)],'h_calon':[('boom',0),('pop',1.3)],'h_rini':[('boom',.6)],
 'i_lembur':[('kertas',.3)],'i_bunyi':[('dering',.1)],'i_darman':[('ting',0)],'i_hook':[('boom',0),('pop',.2)],'i_baik':[('ting',.8)],'i_satpam':[('whoosh',0),('sorak',.3)],'i_lupa':[('pop',1.3)],'i_rini':[('ting',0)],'i_meja':[('pop',.2),('pop',.4),('pop',.6),('pop',.8),('pop',1.0),('pop',1.2)],'i_masuk':[('whoosh',.1),('boom',.9)],'i_hendra':[('pop',0)],'i_atasan':[('boom',.7)],'i_antre':[('lari',.2)],'i_seragam':[('sobek',1.0)],'i_wc':[('splash',.9)],'i_istri':[('boom',.8)],
 'i_urusan':[('whoosh',0)],'i_tahan':[('bruk',1.2)],'i_diam':[('jangkrik',0)],'i_rendah':[('ting',.8)],'i_tepuk':[('tepuk',.1)],'i_datang':[('pintu',.2)],'i_lamar':[('sobek',.6)],'i_bukan':[('boom',.7)],'i_pelit':[('boom',0)],'i_gara':[('boom',.4)],'i_telepon':[('dering',.1)],'i_syarat':[('ting',.5)],'i_kipas':[('dramatis',0)],'i_hitung':[('pop',.3),('pop',.6),('pop',.9),('pop',1.2)],'i_pingsan':[('whoosh',.3),('bruk',.8)],
 'v_sepuluh':[('pop',.1),('pop',.3),('pop',.5),('pop',.7),('pop',.9)],'v_lidah':[('ting',.6)],'v_tigahari':[('uap',.4)],'v_dobel':[('ketuk',.4),('ketuk',.9),('ketuk',1.4)],'v_hook':[('boom',0),('pop',.2)],'v_sendok':[('uap',.1)],'v_makan':[('pop',1.4)],'v_enak':[('ting',.2)],'v_tiga':[('detik',.1)],'v_api':[('uap',0),('boom',.1),('uap',.5)],'v_pedas':[('whoosh',0)],'v_antre':[('lari',.1)],'v_nangis':[('splash',.2)],'v_level':[('boom',.7)],'v_lomba':[('ting',.4)],'v_cicip':[('pop',.1)],'v_murah':[('ting',.9)],'v_lampu':[('bruk',.3)],'v_tujuh':[('boom',1.2)],'v_mata':[('jangkrik',0)],'v_balik':[('boom',0)],'v_kurung':[('whoosh',0)],
 'v_sendiri':[('ting',.8)],'v_kabur':[('lari',.2)],'v_warung':[('boom',1.5)],'v_janji':[('pop',0)],'v_aman':[('ting',.6)],'v_bel':[('ketuk',.1),('ketuk',.4),('ketuk',.7)],'v_bude':[('pintu',0)],'v_beku':[('jangkrik',.5)],'v_bocor':[('ting',0),('dramatis',.9)],
 'x_jelasin':[('whoosh',0)],'x_tidur':[('detik',.2)],'x_sendok':[('ting',.3)],'x_bangga':[('ting',.8)],'x_hook':[('boom',0),('pop',.2)],'x_gedor':[('ketuk',0),('ketuk',.2),('ketuk',.4),('ketuk',.6)],'x_lewat':[('whoosh',1.0)],'x_tangkap':[('bruk',.2),('boom',.8)],'x_tunjuk':[('jangkrik',.5)],'x_langganan':[('ting',0)],'x_tatap':[('boom',0),('sobek',.4),('sobek',.9)],'x_tantang':[('dramatis',0)],'x_takut':[('bruk',0)],'x_lihat':[('pop',.2),('pop',.5),('pop',.8)],'x_aku':[('boom',0)],'x_malam':[('ketuk',.5),('ketuk',.8),('ketuk',1.1)],'x_dua':[('boom',2.0)],
 'x_lagi':[('ketuk',.5),('ketuk',.8),('ketuk',1.1)],'x_coret':[('sobek',2.2)],'x_tiga':[('ketuk',.3),('ketuk',.6),('ketuk',.9)],'x_hari':[('sorak',.1),('tepuk',.5)],'x_sepuluh':[('uap',.2),('uap',1.2)],'x_leleh':[('splash',.8)],'x_merah':[('ting',.6)],'x_manis':[('jangkrik',.4)],'x_gula':[('pop',1.4)],'x_menang':[('detik',.1)],'x_drum':[('ketuk',0),('ketuk',.15),('ketuk',.3),('ketuk',.45),('ketuk',.6),('ketuk',.75),('ketuk',.9),('ketuk',1.05),('ketuk',1.2)],'x_tunggu':[('pintu',0),('boom',.1)],'x_ibu':[('dramatis',0)],
 'y_mahal':[('sobek',.9),('boom',1.4)],'y_numpang':[('jangkrik',1.2)],'y_siap':[('ting',.1)],'y_hook':[('boom',0),('pop',.2)],'y_arisan':[('jangkrik',.6)],'y_asin':[('whoosh',0)],'y_mata':[('splash',.3)],'y_rasa':[('pop',.4),('pop',1.2),('pop',2.0)],'y_campur':[('splash',.8),('splash',1.2),('splash',1.6)],'y_enak':[('ting',.2)],'y_rebut':[('lari',0),('sorak',.4)],'y_tiga':[('detik',.1)],'y_api':[('uap',0),('boom',.1),('uap',.4),('uap',.7)],'y_lari':[('lari',.4)],'y_esteh':[('klakson',0)],'y_laku':[('ting',1.6)],'y_menang':[('dramatis',.5)],'y_piala':[('tepuk',0),('splash',.9)],
 'y_akur':[('ting',.8)],'y_merek':[('ting',.5)],'y_piring':[('boom',.8)],'y_kos':[('ting',.7)],'y_baru':[('pintu',.1)],'y_malam':[('bruk',.9)],'y_ketuk':[('ketuk',.2),('ketuk',.65),('ketuk',1.1)],'y_lapar':[('boom',.4)],'y_kunci':[('ketuk',.3),('ketuk',.65),('ketuk',1.0)],
 's3_sepi':[('lari',.9)],'s4_hook':[('dramatis',0),('boom',.3)],'s4_sidang':[('ketuk',.1),('ketuk',.45)],'s4_petok':[('petok',.1)],'s4_sisa':[('pop',.1)],'s4_matok':[('ketuk',.5),('ketuk',.85),('petok',1.4)],'s4_datang':[('pintu',.2)],'s4_maktidur':[('dramatis',0),('boom',.1)],'s4_rumus':[('kertas',.4),('ting',1.4)],'s4_sambal':[('uap',.8)],'s4_hah':[('jangkrik',.5)],'s4_kaleng':[('bruk',.7)],'s4_isi':[('pop',.3)],'s4_piala':[('ting',.2),('sorak',1.0)],'s4_telat':[('ketuk',.1)],'s4_paket':[('ting',.5)],'s4_gosong':[('uap',.2),('boom',.9)],'s4_lulus':[('sorak',.7),('ting',.7)],'s4_wisuda':[('sorak',.2)],'s4_rajin':[('ting',.5)],'s4_kipas':[('boom',.1),('jangkrik',.6)],'s4_anak':[('sorak',.3)],'s4_malam':[('ketuk',1.0),('ketuk',1.4)],'s4_ulangan':[('kertas',.1),('dramatis',.9)],
 'w1_hook':[('boom',0),('pop',1.2)],'w1_buka':[('sorak',.5)],'w1_kasir':[('ting',.6)],'w1_petok':[('petok',.1),('ting',.6)],'w1_kopi':[('pop',0)],'w1_mi':[('pop',0)],'w1_telur':[('pop',0),('jangkrik',2.0)],'w1_ngutang':[('kertas',.3),('kertas',.7)],'w1_jilid':[('bruk',.9),('bruk',1.3)],'w1_laci':[('pintu',.2),('jangkrik',1.4)],'w1_bangkrut':[('boom',1.1)],'w1_pasang':[('ketuk',.5),('ketuk',.9)],'w1_tulisan':[('ting',.2)],'w1_besok':[('lari',.3)],'w1_baca':[('boom',0)],'w1_nunggu':[('jangkrik',1.3)],'w1_nagih':[('boom',.3)],'w1_kejar':[('petok',.05),('lari',.2),('petok',.8)],'w1_lunas':[('ting',.3),('sorak',.9)],'w1_nama':[('kertas',.2)],'w1_halaman':[('kertas',.3),('kertas',.9)],'w1_makijah':[('dramatis',0),('boom',.05)],'w1_kerupuk':[('kertas',.9),('kertas',1.3),('kertas',1.7)],'w1_pisah':[('ting',.3),('ting',1.2)],'w1_catat':[('ting',1.2),('ting',2.0)],'w1_bayar':[('pop',.5),('pop',1.2)],'w1_untung':[('ting',.7),('sorak',1.0)],'w1_seberang':[('dramatis',.5)],'w1_murah':[('boom',.6)],'w1_jago':[('dramatis',0),('boom',.05),('petok',.5)],
 's3_hook':[('boom',0),('bruk',1.8)],'s3_iklan':[('ting',1.0)],'s3_cair':[('sorak',.8)],'s3_buat':[('pop',.8)],'s3_klik':[('pop',.7),('pop',1.4),('pop',2.0)],'s3_masuk':[('ting',.2)],'s3_kurang':[('jangkrik',.6)],'s3_admin':[('pop',0)],'s3_teror':[('dering',.9),('dering',2.2)],'s3_ancam':[('boom',0)],'s3_satu':[('jangkrik',.9)],'s3_halo':[('dramatis',0)],'s3_salah':[('lari',1.4)],'s3_kenal':[('ting',.8)],'s3_kelas':[('boom',1.1)],'s3_hafal':[('jangkrik',1.4)],'s3_ciri1':[('ting',.4)],'s3_ciri2':[('ting',.4)],'s3_ciri3':[('ting',.4)],'s3_cek':[('ting',1.1)],
 's3_lapor':[('sorak',.9)],'s3_jahit':[('kertas',.8)],'s3_petok':[('petok',.1)],'s3_kamera':[('ketuk',.6)],'s3_tidur':[('uap',.3)],'s3_putar':[('ketuk',.2)],'s3_kapur':[('jangkrik',.2)],'s3_jago':[('dramatis',0),('boom',.05)],
 's2_hook':[('boom',0)],'s2_bunyi':[('dering',.6)],'s2_halo':[('pop',0)],'s2_hadiah':[('sorak',.6),('ting',.2)],'s2_senang':[('pop',0)],'s2_minta':[('ting',1.0)],'s2_stop':[('boom',0)],'s2_sita':[('whoosh',.3)],'s2_otp':[('ting',1.4)],'s2_bank':[('bruk',.9)],'s2_jadi':[('jangkrik',.4)],'s2_nggak':[('boom',.1)],'s2_nama':[('pop',1.7)],'s2_ide':[('ting',.3),('pop',2.0)],
 's2_petok':[('petok',.1)],'s2_petok2':[('petok',.05),('petok',.5)],'s2_catat':[('kertas',.2)],'s2_dua':[('whoosh',.6),('whoosh',1.2)],'s2_pulsa':[('jangkrik',.8)],'s2_ingat':[('ting',.9),('bruk',2.0)],'s2_lapor':[('ting',1.6)],'s2_baru':[('pintu',.2)],'s2_bawa':[('bruk',.1),('sorak',1.0)],'s2_siti':[('pop',0)],'s2_papan':[('kertas',.8)],'s2_tulis':[('dramatis',.1)],'s2_sambal':[('ketuk',.1)],'s2_nengok':[('whoosh',.3)],'s2_apa':[('jangkrik',.2)],
 's1_malam':[('pop',.1)],'s1_nisan':[('dramatis',.2)],'s1_cek':[('ting',1.4)],'s1_maaf':[('jangkrik',.4)],'s1_hook':[('boom',0),('pop',.2)],'s1_murid':[('jangkrik',.4)],'s1_salam':[('ketuk',.1),('ketuk',.4)],'s1_bangku':[('bruk',1.0)],'s1_petok':[('petok',.1)],'s1_hoaks':[('boom',1.1)],'s1_heboh':[('dering',.3),('ting',1.3)],'s1_pesan':[('ting',0),('boom',.3)],'s1_kubur':[('lari',0),('bruk',1.3)],'s1_siapa':[('ketuk',.1)],'s1_lagi':[('jangkrik',.7)],'s1_ciri1':[('ting',1.1)],'s1_ciri2':[('ting',.5)],'s1_ciri3':[('ting',.5)],'s1_tiga':[('bruk',.9)],'s1_saring':[('sorak',1.1)],'s1_telusur':[('whoosh',.2),('whoosh',1.0),('whoosh',1.8)],
 's1_hendra':[('dramatis',0),('boom',.2)],'s1_muter':[('whoosh',.3),('whoosh',1.2)],'s1_gali':[('kertas',.2),('pop',1.0)],'s1_papan':[('kertas',1.0)],'s1_geleng':[('jangkrik',.3)],'s1_ttd':[('dramatis',.2),('boom',1.6)],
 'b4_tong':[('bruk',.9),('sorak',1.3)],'b4_sst':[('jangkrik',.6)],'b4_resmi':[('ting',.9)],'b4_hook':[('boom',0),('lari',.5)],'b4_luar':[('whoosh',.3)],'b4_jejak':[('petok',.2),('pop',1.6)],'b4_ikuti':[('lari',.1),('lari',.9)],'b4_tawar':[('boom',.9)],'b4_kenal':[('boom',0)],'b4_beli':[('pop',.9),('pop',1.3),('pop',1.7)],'b4_utuh':[('ting',.3),('sorak',1.1)],'b4_ya':[('kertas',.3)],'b4_angka':[('ting',.2),('ting',.6),('ting',1.0)],'b4_kos':[('dramatis',.3)],'b4_semua':[('kertas',.9),('kertas',1.4)],'b4_habis':[('boom',.6)],'b4_bener':[('jangkrik',0)],
 'b4_nangis':[('splash',.9)],'b4_peluk':[('whoosh',.2),('boom',1.4)],'b4_utang':[('boom',.6)],'b4_kiki':[('pop',0),('ting',.6)],'b4_cara':[('ting',1.4),('pop',2.6)],'b4_jago':[('sorak',.9)],'b4_petok':[('petok',.2)],'b4_akhirb':[('kertas',.2)],'b4_kaya':[('dramatis',0),('boom',.9)],'b4_kalah':[('jangkrik',.5)],
 'b3_nomor':[('kertas',.2),('ting',1.4)],'b3_rumus':[('boom',.2)],'b3_titip':[('bruk',.9)],'b3_depan':[('lari',0),('lari',.7),('whoosh',1.4)],'b3_sedih':[('jangkrik',.6)],'b3_hook':[('boom',0),('pop',.2)],'b3_ruang':[('pintu',.1)],'b3_kursi':[('whoosh',.1),('whoosh',.7),('bruk',1.6)],'b3_marah':[('boom',0)],'b3_susu':[('jangkrik',.3)],'b3_pojok':[('splash',1.6)],'b3_korban':[('dramatis',.3)],'b3_kartu':[('ting',.2)],'b3_krayon':[('kertas',.1),('boom',1.2)],'b3_kali':[('ketuk',.9),('ting',2.0)],'b3_pr':[('boom',.4)],'b3_hening':[('jangkrik',0)],'b3_main':[('pop',0)],'b3_malu':[('bruk',.6)],
 'b3_cek':[('boom',0)],'b3_cek1':[('ting',.2),('ting',1.4)],'b3_cek2':[('ting',.2),('sorak',1.2)],'b3_aman':[('ting',.1)],'b3_bank':[('dramatis',1.2)],'b3_jago':[('petok',.5)],'b3_nengok':[('whoosh',.1),('boom',1.6)],'b3_lari':[('lari',0),('lari',.7)],'b3_buka':[('pintu',.1),('boom',1.2)],'b3_buku':[('jangkrik',.2)],'b3_tempel':[('kertas',.5)],'b3_tutup':[('dramatis',.2)],
 'b2_jual':[('petok',.9),('lari',1.2)],'b2_iri':[('jangkrik',.4)],'b2_ketipu':[('dramatis',1.0)],'b2_rini':[('pop',0)],'b2_putar':[('whoosh',.4),('whoosh',1.4)],'b2_hook':[('boom',0),('pop',.2),('ting',1.6)],'b2_antre':[('lari',0)],'b2_rahasia':[('ting',.8)],'b2_petok':[('petok',.1)],'b2_coba':[('kertas',.6)],'b2_besok':[('ting',1.2)],'b2_dobel':[('sorak',0)],'b2_gila':[('sorak',.1),('lari',.3)],'b2_kipas':[('boom',1.0)],'b2_joko':[('sobek',.3),('pop',1.1)],'b2_bohong':[('boom',0),('bruk',1.4)],'b2_dengar':[('jangkrik',.2)],'b2_yakin':[('pop',0)],'b2_yakin2':[('ting',.1)],'b2_struk':[('kertas',.1),('kertas',.6),('boom',1.5)],'b2_koper':[('ting',.4),('ting',.8),('bruk',1.7)],
 'b2_janji':[('ting',.2)],'b2_mimpi':[('ting',.8)],'b2_pagi':[('jangkrik',.6)],'b2_buka':[('pintu',.2),('boom',1.6)],'b2_ikat':[('jangkrik',0)],'b2_nangis':[('boom',0),('splash',.3)],'b2_teman':[('dramatis',.3)],'b2_datang':[('petok',.4),('kertas',1.6)],'b2_alamat':[('kertas',0)],'b2_ceo':[('dramatis',.2),('boom',1.0)],
 'b1_hook':[('boom',0),('pop',.2)],'b1_brankas':[('uap',.3)],'b1_satpam':[('petok',.5)],'b1_galak':[('petok',0),('lari',.5)],'b1_atm':[('ting',1.4)],'b1_kartu':[('pop',0)],'b1_saldo':[('bruk',0)],'b1_struk':[('kertas',.1),('kertas',.6),('boom',1.3)],'b1_malam':[('ketuk',.3),('ketuk',.7),('ketuk',1.1)],'b1_awal':[('boom',0)],'b1_kalah':[('jangkrik',0)],'b1_semua':[('ting',.3),('ting',.9)],'b1_receh':[('ting',.3),('ting',.6),('ting',.9),('ting',1.2)],'b1_catat':[('kertas',.8),('kertas',1.5)],
 'b1_jangan':[('boom',0)],'b1_panci':[('whoosh',.3),('splash',.8)],'b1_koper':[('pintu',.1)],'b1_jatuh':[('bruk',1.0)],'b1_cabai':[('jangkrik',.7)],'b1_tidur':[('uap',.2)],'b1_buka':[('pintu',.3)],'b1_nama':[('boom',.6)],'b1_tulis':[('dramatis',.2)],'b1_petok':[('petok',0),('petok',.7)],'b1_ketahuan':[('boom',0)],'b1_ketuk':[('ketuk',.6),('ketuk',.9),('ketuk',1.2)],'b1_darman':[('ting',0),('ting',1.6)],'b1_mata':[('pintu',0),('pop',.4),('pop',.6),('pop',.8)],
 'c1_hook':[('boom',0),('pop',.2),('ting',1.2)],'c1_intip':[('jangkrik',.2)],'c1_asli':[('klakson',0)],'c1_mang':[('boom',0)],'c1_inspirasi':[('ting',.2)],'c1_depan':[('whoosh',.6),('bruk',1.1)],'c1_genteng':[('pop',.9),('uap',1.3)],'c1_turun':[('whoosh',0)],'c1_daftar':[('kertas',1.4),('kertas',1.9)],'c1_duluan':[('ketuk',.2),('ketuk',.7),('ketuk',1.2)],'c1_terbang':[('whoosh',1.6)],'c1_pasal':[('kertas',1.6),('kertas',2.2),('kertas',2.8)],
 'c1_tarik':[('sobek',.4)],'c1_baca':[('boom',1.2)],'c1_lomba':[('dramatis',0)],'c1_map':[('pintu',.2)],'c1_mohon':[('ting',.5),('boom',2.8)],'c1_tetangga':[('jangkrik',.9)],'c1_kata':[('boom',0),('dramatis',.1)],'c1_kata2':[('ting',4.2)],'c1_ngomong':[('jangkrik',.2)],'c1_kadus':[('ketuk',.7),('ketuk',1.1),('dramatis',3.0)],
 'c2_hook':[('boom',0),('pop',.5),('ting',1.4)],'c2_umum':[('ketuk',.1),('ketuk',.4)],'c2_punya':[('dramatis',0)],'c2_duaribu':[('ting',.8)],'c2_isyarat':[('pop',.3),('pop',.7),('pop',1.2)],'c2_melek':[('ting',1.2)],'c2_ide':[('ting',.7)],'c2_nasi':[('ketuk',.05)],'c2_teh':[('ketuk',.05)],'c2_habis':[('pop',0.10),('pop',0.27),('pop',0.44),('pop',0.61),('pop',0.78),('pop',0.95),('pop',1.12),('pop',1.29)],'c2_sepi':[('jangkrik',.1),('jangkrik',1.6)],'c2_kadus':[('boom',.1)],'c2_lho':[('boom',0)],'c2_lima':[('ting',1.0)],'c2_surat':[('kertas',.1),('kertas',.6),('kertas',1.1),('whoosh',1.3)],'c2_ditolak':[('ketuk',0.61),('boom',0.61),('ketuk',1.69),('boom',1.69),('ketuk',2.72),('boom',2.72)],'c2_semua':[('boom',0)],'c2_nini':[('whoosh',0),('sorak',0.97)],'c2_milik':[('dramatis',2.03)],'c2_kata':[('boom',0),('dramatis',.1)],'c2_kata2':[('ting',2.85)],'c2_tagih':[('whoosh',0),('ting',1.76)],'c2_sepatu':[('pop',.6),('pop',.85),('pop',1.1),('dramatis',3.9)],
 'c3_hook':[('boom', 0), ('pop', 0.2)],'c3_gara':[('pop', 0.4), ('pop', 0.6), ('pop', 0.8), ('ting', 2)],'c3_jual':[('klakson', 0), ('uap', 1.52)],'c3_alot':[('jangkrik', 0.6)],'c3_kunyah':[('whoosh', 0)],'c3_antre':[('lari', 0.1)],'c3_level':[('boom', 1.42), ('uap', 1.42)],'c3_merekku':[('boom', 0)],'c3_kaki':[('pop', 0), ('pop', 1.89)],'c3_sama':[('boom', 0)],'c3_jalan':[('ting', 1.3)],'c3_coba':[('splash', 0.4), ('splash', 0.8), ('splash', 1.2), ('splash', 1.6)],'c3_beda':[('bruk', 0), ('splash', 0.05), ('pop', 0.45), ('jangkrik', 0.8)],'c3_surat':[('kertas', 0.2)],'c3_jenis':[('dramatis', 0.93)],'c3_nini':[('whoosh', 0)],'c3_nanya':[('ting', 0.2), ('pop', 1.09)],'c3_balas':[('boom', 0.25), ('dramatis', 0.4)],'c3_sandal':[('klakson', 0), ('ting', 1.97)],'c3_sejenis':[('whoosh', 0), ('boom', 1.99), ('kertas', 2.82)],'c3_niru':[('dramatis', 0), ('pop', 0.7)],'c3_kata':[('boom', 0), ('dramatis', 0.1)],'c3_kata2':[('ketuk', 1.43), ('ting', 4.41)],'c3_makan':[('kertas', 0.2), ('kertas', 0.8), ('kertas', 1.4)],'c3_gal4u':[('klakson', 0.1), ('ting', 2.2), ('dramatis', 4.01)],
 'c4_hook':[('boom', 0), ('klakson', 0.3)],'c4_mang':[('boom', 0)],'c4_empat':[('pop', 1.79), ('ting', 2.42)],'c4_baca':[('boom', 0), ('pop', 0.4)],'c4_bingung':[('jangkrik', 0.8)],'c4_ikut':[('pop', 0.2), ('pop', 0.45), ('pop', 0.7), ('pop', 0.95), ('pop', 1.2), ('pop', 1.45)],'c4_kadus':[('ketuk', 0.05), ('ting', 1)],'c4_nini':[('pintu', 0), ('boom', 1.87)],'c4_surat':[('whoosh', 0.8), ('pop', 1.75)],'c4_tolak':[('ketuk', 0.25), ('boom', 0.25)],'c4_tutup':[('pop', 0.99), ('pop', 1.78)],'c4_sama':[('ting', 0)],'c4_jauh':[('whoosh', 0.6)],'c4_sama2':[('boom', 0)],'c4_aman':[('sorak', 0.1)],'c4_sepuluh':[('ketuk', 0.1), ('ting', 2.01)],'c4_tunggu':[('bruk', 0.1)],'c4_lama':[('detik', 0.3), ('detik', 1.3), ('detik', 2.3)],'c4_tua':[('ketuk', 0.1)],'c4_panjang':[('kertas', 0.1), ('ting', 0.7)],'c4_bangun':[('boom', 0.94)],'c4_kata':[('boom', 0), ('dramatis', 0.1), ('ketuk', 2.93)],'c4_kata2':[('ting', 3.14)],'c4_lagu':[('ting', 0.1), ('boom', 2.4), ('dramatis', 3.8)],
 'c5_hook':[('boom', 0), ('pop', 0.2)],'c5_lagu':[('pop', 2.99)],'c5_kadus':[('lari', 0.4)],'c5_maling':[('whoosh', 0), ('boom', 1.4)],'c5_nini':[('pop', 1.27)],'c5_mang':[('boom', 0)],'c5_mana':[('ketuk', 0.1)],'c5_bebas':[('sorak', 0.2)],'c5_masuk':[('pintu', 1.6), ('jangkrik', 0.1)],'c5_kaset':[('dramatis', 0.05), ('ting', 0.5)],'c5_putar':[('ketuk', 1.1)],'c5_latar':[('boom', 0.05)],'c5_suara':[('boom', 0)],'c5_umur':[('pop', 0.4)],'c5_sst':[('jangkrik', 1)],'c5_syarat':[('ting', 1.79)],'c5_kata':[('boom', 0), ('dramatis', 0.1), ('ting', 1.28), ('ketuk', 5.49)],'c5_kata2':[('ketuk', 2.24)],'c5_vokal':[('sorak', 0.1)],'c5_foto':[('ting', 0.5), ('whoosh', 2.75), ('dramatis', 4.28)],
 'c6_hook':[('boom', 0), ('pop', 0.2)],'c6_gara':[('ting', 0.4)],'c6_cilok':[('pop', 0.1)],'c6_mang':[('boom', 0)],'c6_bukan':[('boom', 0.05), ('whoosh', 0)],'c6_kang':[('ketuk', 0.05), ('ketuk', 0.8), ('ketuk', 1.55)],'c6_gratis':[('pop', 1.96)],'c6_sarung':[('jangkrik', 0.9)],'c6_potong':[('sobek', 0.35)],'c6_spons':[('boom', 1.07)],'c6_baskom':[('splash', 0.2), ('pop', 1.86)],'c6_dimas':[('jangkrik', 1.6)],'c6_kata':[('boom', 0), ('dramatis', 0.1), ('ting', 1.36), ('ketuk', 3.44)],'c6_kata2':[('ting', 1.68), ('ketuk', 2.85)],'c6_bayar':[('ting', 1.64)],'c6_asli':[('ketuk', 0.02), ('ting', 0.3)],'c6_viral':[('whoosh', 0), ('sorak', 3.58)],'c6_gercep':[('klakson', 0.05), ('pop', 0.6), ('dramatis', 3.77)],
 'c7_hook':[('boom', 0), ('pop', 2.88)],'c7_belum':[('uap', 0.2), ('pop', 1.4)],'c7_cuma':[('boom', 1.74)],'c7_kerja':[('whoosh', 3.39)],'c7_koleksi':[('pop', 1.2), ('pop', 2.19), ('pop', 3.27)],'c7_siap':[('ting', 0.6)],'c7_koran':[('kertas', 0.2), ('kertas', 0.9)],'c7_baca':[('ting', 1.6)],'c7_tiap':[('boom', 0)],'c7_sarapan':[('kertas', 0.6), ('jangkrik', 1)],'c7_umum':[('detik', 0.6), ('boom', 2.76)],'c7_lari':[('lari', 0.1), ('whoosh', 0)],'c7_bukti':[('ting', 1.23), ('ting', 2.18)],'c7_kirim':[('detik', 0.1), ('whoosh', 0.89), ('sorak', 1.3900000000000001)],'c7_tolak':[('boom', 0.2), ('ketuk', 0.88)],'c7_kata':[('boom', 0), ('dramatis', 0.1), ('ting', 1.64), ('ketuk', 6.0)],'c7_kata2':[('ting', 2.71), ('ketuk', 5.18)],'c7_udah':[('sorak', 0.2)],'c7_artis':[('pop', 0.35), ('dramatis', 3.72)],
 'c8_hook':[('boom', 0), ('sorak', 0.2)],'c8_ratu':[('ting', 0.2)],'c8_tv':[('pop', 0.03), ('jangkrik', 1.3)],'c8_kadus':[('pop', 0.15), ('pop', 0.3), ('pop', 0.45)],'c8_mobil':[('klakson', 0.3), ('pintu', 2.44), ('sorak', 2.79)],'c8_muka':[('boom', 0)],'c8_kumis':[('kertas', 0.2), ('kertas', 0.6), ('ting', 1.02)],'c8_tetap':[('boom', 0)],'c8_merek':[('pop', 0.1), ('ketuk', 3.22)],'c8_terkenal':[('pop', 1.58)],'c8_monas':[('bruk', 2.63)],'c8_wig':[('whoosh', 1.63), ('boom', 1.73), ('bruk', 2.33)],'c8_palsu':[('dramatis', 2.59)],'c8_copas':[('boom', 0), ('jangkrik', 1.8)],'c8_kata':[('boom', 0), ('dramatis', 0.1), ('ting', 0.5), ('ting', 2.68)],'c8_kata2':[('ketuk', 3.23), ('ting', 5.31)],'c8_kata3':[('kertas', 0.1), ('ketuk', 0.92)],'c8_sendiri':[('ting', 0.35)],'c8_laku':[('sorak', 0), ('whoosh', 1.06), ('whoosh', 2.09)],'c8_gercep':[('boom', 0), ('ketuk', 3.27), ('dramatis', 6.19)],
 'c9_hook':[('boom',0),('pop',.2)],'c9_stop':[('pop',.1),('boom',3.0)],'c9_mana':[('whoosh',0)],'c9_sst':[('jangkrik',.9)],'c9_cari':[('ketuk',.35),('ketuk',.8),('ketuk',1.25),('boom',2.1)],'c9_kadus':[('pop',.9)],'c9_gudang':[('pintu',0),('whoosh',1.7)],'c9_laba':[('jangkrik',.9)],'c9_hangus':[('boom',1.6),('uap',1.7)],'c9_tidak':[('boom',0),('whoosh',-.1)],'c9_gugat':[('kertas',.1),('ketuk',1.9)],'c9_foto':[('ting',.6)],'c9_jepret':[('sobek',1.8),('boom',2.2)],'c9_copas':[('jangkrik',1)],'c9_gugah':[('ketuk',.1),('ketuk',.5),('ketuk',.9),('ketuk',1.3)],'c9_bangun':[('dering',0),('jangkrik',1)],'c9_putus':[('kertas',1.4)],'c9_hakim':[('ketuk',.81),('boom',.81),('ketuk',1.1)],'c9_kata':[('boom',0),('dramatis',.1),('ting',2.03),('ketuk',5.2)],'c9_kata2':[('ting',1.25),('ketuk',1.63)],'c9_lanjut':[('sorak',.2)],'c9_lain':[('ting',.7)],'c9_ranjang':[('pop',.05),('pop',.2),('pop',.35)],'c9_kumis':[('whoosh',0),('pop',.4),('dramatis',2.5)],
 'c10_hook':[('boom', 0), ('pop', 0.96), ('pop', 1.11)],'c10_terima':[('ting', 0.1)],'c10_hari':[('pop', 0.05), ('pop', 0.5), ('pop', 0.95), ('pop', 1.4), ('pop', 1.85), ('pop', 2.3)],'c10_panci':[('pintu', 1.05)],'c10_kumis':[('ketuk', 0.1), ('ketuk', 0.5), ('jangkrik', 1.9)],'c10_grup':[('pop', 0.2), ('ting', 1.27), ('pop', 1.77)],'c10_kaget':[('boom', 0)],'c10_sore':[('uap', 0.1), ('pop', 0.3)],'c10_kaus':[('pop', 0.34)],'c10_rasa':[('uap', 0.2)],'c10_jadwal':[('boom', 1.98), ('jangkrik', 2.88)],'c10_saya':[('boom', 0), ('dramatis', 0.1)],'c10_kata':[('ting', 1.29), ('ketuk', 2.52), ('ketuk', 3.13), ('ketuk', 5.15)],'c10_kata2':[('ting', 0.75), ('ting', 2.81), ('boom', 4.45)],'c10_jatuh':[('whoosh', 1.33), ('splash', 1.78)],'c10_dua':[('boom', 0.1), ('jangkrik', 1.1)],'c10_cabai':[('ting', 0.1), ('sorak', 0.5), ('pop', 2.26), ('dramatis', 4.53)],
 'u_hook':[('boom',0),('pop',.2)],'u_mahal':[('ting',.8)],'u_brosur':[('kertas',.2)],'u_rumah':[('ting',.2)],'u_curiga':[('jangkrik',.4)],'u_mak':[('pintu',0)],'u_gulung':[('kertas',.2),('kertas',.9),('kertas',1.6)],'u_satu':[('pop',.1)],'u_dua':[('pop',.1)],'u_tiga':[('pop',.1)],'u_tujuh':[('boom',.2)],'u_diam':[('jangkrik',0)],'u_murah':[('ting',.4)],'u_ttd':[('whoosh',0)],'u_dodi':[('pop',.4)],'u_kemarin':[('boom',.9)],'u_malam':[('detik',0),('bruk',1.0)],
 'u_ketuk':[('ketuk',.2),('ketuk',.65),('ketuk',1.1)],'u_panik':[('boom',0)],'u_lapar':[('whoosh',0)],'u_hening':[('jangkrik',0)],'u_kunci':[('ketuk',.3),('ketuk',.55),('ketuk',.75),('ketuk',1.0),('ketuk',1.2)],'u_buka':[('pintu',.3)],'u_bagus':[('boom',0)],'u_panci':[('uap',.3),('uap',1.2)],'u_teriak':[('ketuk',.2),('ketuk',.4),('ketuk',.6),('ketuk',.8)],'u_lari':[('boom',0)],'u_bos':[('dramatis',.2)],
 'j_pantes':[('pop',.8)],'j_lagi':[('boom',0)],'j_hook':[('boom',0),('pop',.2)],'j_darman':[('ting',.3)],'j_mahal':[('whoosh',0)],'j_stiker':[('pop',.6)],'j_milik':[('boom',1.4)],'j_hilang':[('whoosh',0)],'j_siapa':[('boom',0)],'j_hening':[('jangkrik',0)],'j_beli':[('ting',.6)],'j_hari':[('sorak',.1)],'j_hitung':[('pop',.2),('pop',.5),('pop',.8),('pop',1.1),('pop',1.4)],'j_kurang':[('boom',1.1)],'j_batal':[('bruk',0),('sobek',.4)],'j_lari':[('lari',.1)],'j_bawa':[('pintu',0)],
 'j_gantian':[('ting',.3)],'j_sah':[('dramatis',.7),('tepuk',1.1)],'j_nikah':[('sorak',.1),('tepuk',.6)],'j_nyala':[('whoosh',.2),('whoosh',.8),('whoosh',1.4)],'j_mati':[('bruk',1.0)],'j_pakde':[('jangkrik',0)],'j_curhat':[('pop',.2),('pop',.5),('pop',.8)],'j_pesan':[('pop',.1)],'j_kirim':[('whoosh',.2),('ting',.7)],'j_salah':[('boom',1.0)],'j_grup':[('pop',.1),('boom',1.1)],'j_hapus':[('whoosh',0)],'j_saya':[('pop',.7),('boom',1.3)],'j_ngetik':[('detik',.1)],'j_bude':[('ting',-.1),('boom',.1)],
 'h_nikah':[('sorak',.2)],'h_mahar':[('pop',.2),('pop',.5),('pop',.8),('pop',1.1)],'h_darman':[('ting',.3)],'h_grup':[('ting',.7)],'h_sayang':[('pop',0)],'h_hening':[('jangkrik',0)],'h_salah':[('boom',0)],'h_hapus':[('whoosh',0)],'h_saya':[('pop',.9),('boom',1.6)],
 'akhir':[('dramatis',-.35),('whoosh',-.1)]}
async def main():
    sem=asyncio.Semaphore(3)
    async def siap(b):
        async with sem: await tts(b['text'],N['suara'][b['who']])
    await asyncio.gather(*[siap(b) for b in N['baris'] if b['who']])
    t=.12; shots=[];clips=[]
    for b in N['baris']:
        if b['who']:
            x,w=await tts(b['text'],N['suara'][b['who']]); d=len(x)/SR
            # tanda baca diambil dari naskah
            src=b['text'].split()
            words=[[t+o,t+o+du,src[i] if len(src)==len(w) else tx] for i,(o,du,tx) in enumerate(w)]
            for i in range(len(words)-2): # singkatan yang dieja: O J K -> OJK
                if [q[2].strip('.,!?') for q in words[i:i+3]]==['O','J','K']: words[i:i+3]=[[words[i][0],words[i+2][1],'OJK'+words[i+2][2][1:]]]; break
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
    J=[(P[a]['a'],P[b]['a'],m) for a,b,m in N['musik']]
    def on(t): return not any(a-.1<t<b-.05 for a,b,_ in J)
    k=0;t=0
    while t<T:
        if on(t):
            m=mel[k%16]
            if m is not None: add(mus,t,.085*note(523.25*2**(m/12),.4,.1))
            if k%2==0: add(mus,t,.16*note(130.8*2**(bas[(k//2)%8]/12),.4,.16,(1,.3)))
            else: add(mus,t,.03*noise(.03)*env(int(.03*SR),.001,.01))
        k+=1;t+=B/2
    for a,b,m in J:
        t=a
        while m=='tegang' and t<b-.3: add(mus,t,.2*note(82.4,.5,.2,(1,.5,.3)));add(mus,t+.22,.13*note(87.3,.4,.15,(1,.5,.3)));t+=.85
    nada=[0,4,7,12,9,7,4,7, 5,9,12,9,7,4,2,None, 0,4,7,12,14,12,9,7, 5,4,2,7,0,None,0,None]
    ronda=[9,None,9,None,9,12,14,None, 12,9,7,9,7,4,2,None, 4,7,9,None,12,9,7,None, 4,2,0,2,-3,None,0,None]
    for a,b,m in J:
        t=a;k=0;st={'odong':.17,'kejar':.15,'sedih':.42,'ronda':.19,'kaset':.19}.get(m)
        while st and t<b-.1:
            if m=='sedih':
                add(mus,t,.13*note(220*2**([0,3,7,12,10,7,3,2, -4,0,3,8,7,3,0,-2][k%16]/12),1.3,.5,(1,.25,.1)))
            elif m in('ronda','kaset'):  # lagu pos ronda (asli): melodi + kentongan; 'kaset' = versi rekaman lama
                q=ronda[k%32]; tua=m=='kaset'
                if q is not None: add(mus,t,(.1 if tua else .13)*note(440*2**(q/12)*(1+.006*np.sin(t*7) if tua else 1),.34,.13,(1,.2,.05) if tua else (1,.4,.25)))
                if k%8 in(0,2,4): add(mus,t,(.2 if tua else .3)*fx('ketuk'))
                if k%4==0 and not tua: add(mus,t,.2*note([110,110,146.8,130.8][(k//8)%4],.3,.14,(1,.4)))
                if tua: add(mus,t,.02*noise(.19)*(rng.random(int(.19*SR))>.97)*3)
            elif m=='odong':
                q=nada[k%32]
                if q is not None: add(mus,t,.13*note(659.25*2**(q/12),.35,.12,(1,.1,.35)))
                if k%2==0: add(mus,t,.17*note([130.8,196,174.6,196][(k//4)%4]*(1 if k%4==0 else 1.5),.3,.12,(1,.5)))
            else:
                add(mus,t,.15*note(98*2**([0,0,3,0,5,0,3,2][k%8]/12),.2,.08,(1,.6,.3)))
                if k%2: add(mus,t,.04*noise(.03)*env(int(.03*SR),.001,.01))
            k+=1;t+=st
    # musik mengecil saat ada orang bicara
    e=lp((abs(voice)>.01).astype(float),int(.25*SR)); mix=voice*1.5+sfx*.55+mus*(1-.45*np.clip(e*2,0,1))
    mix=np.tanh(mix*1.1)*.9; pcm=(mix*32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-af','loudnorm=I=-15:TP=-1.5:LRA=11','-ar','48000',D+'/audio.wav'],input=pcm,check=True)
    F=int(T*FPS); m=[float(np.sqrt((voice[int(i*SR/FPS):int((i+1)*SR/FPS)]**2).mean())) for i in range(F)]
    json.dump(dict(T=T,F=F,fps=FPS,shots=shots,mouth=[round(min(1,v/.16),3) for v in m],judul=N['judul'],seri=N['seri'],part=N['part'],lanjut=N['lanjut'],akhir=N.get('akhir')),open(D+'/timeline.json','w'))
    print('durasi',round(T,1)); [print(s['id'],round(s['a'],2),round(s['b'],2),len(s['words'])) for s in shots]
asyncio.run(main())
