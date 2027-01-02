# Video cerita kartun 2D

Seri "Salah Jas". Ukuran 1080x1920, 30 fps.

- `naskah1.json` sampai `naskah4.json`: judul, dialog, dan suara tiap tokoh per part
- `suara.py`: membuat suara, musik, dan efek (`pip install edge-tts numpy`, perlu ffmpeg)
- `logo.png`: logo kanal MuskalDev, otomatis dipasang di kiri atas semua video dan cover
- `cover.js`: membuat `Cover-Part1.jpg` sampai `Cover-Part4.jpg` (`node cover.js`)
- `gambar.js`: tokoh, latar, dan adegan dasar; `part3.js`: adegan Part 3; `part124.js`: adegan tambahan Part 1, 2, dan 4
- `render.js`: menyusun video (`npm i playwright`)

Contoh untuk Part 2: `python suara.py 2`, lalu `node render.js 2`. Hasilnya `build/ep2/video.mp4`.

Font Baloo 2 berlisensi OFL (`OFL-Baloo2.txt`).

Season 2: `naskah5.json` (Part 1) dan `naskah6.json` (Part 2), gambarnya di `musim2.js`. Jalankan `suara.py 5` lalu `render.js 5`, begitu juga dengan 6.

Seri Grup Keluarga: `naskah7.json` (Part 1), `naskah8.json` (Part 2), `naskah9.json` (Part 3), `naskah10.json` (Part 4, tamat), gambarnya di `grup.js`. Suaranya memakai Supertonic 3 (model OpenRAIL-M, https://huggingface.co/Supertone/supertonic-3) yang berjalan di komputer sendiri: `pip install supertonic`. Lisensinya melarang menyembunyikan bahwa suaranya buatan mesin, jadi cantumkan di caption. Suara dengan kunci `voice` masih memakai edge-tts.

Seri Kos Mak Ijah: `naskah11.json` (Part 1), `naskah12.json` (Part 2), `naskah13.json` (Part 3), `naskah14.json` (Part 4, tamat), gambarnya di `kos.js`. Pemerannya sama dengan seri lain.

Seri Kampung Copas: `naskah15.json` (Episode 1), gambar dan tokoh barunya di `copas.js`.

Seri Bank Mak Ijah: `naskah16.json` (Part 1), `naskah17.json` (Part 2), `naskah18.json` (Part 3), `naskah19.json` (Part 4, tamat), gambarnya di `bank.js`. Kunci `nada` pada suara mengubah tinggi-rendah suara tokoh.

Kampung Copas Episode 2: `naskah102.json`, gambarnya di `copas2.js`. `node cover.js 102` membuat cover episode itu saja.

Kampung Copas Episode 3: `naskah103.json`, gambarnya di `copas3.js` (memakai alat bantu dari `copas2.js`).

Kampung Copas Episode 4: `naskah104.json`, gambarnya di `copas4.js`. Mulai Episode 2, nomor Kampung Copas = 100 + episode, supaya tidak bentrok dengan seri lain.

Seri Warung Mak Ijah: `naskah24.json` (Part 1), gambarnya di `warung.js`.

Seri Sekolah Mak Ijah: `naskah20.json` (Part 1), `naskah21.json` (Part 2), `naskah22.json` (Part 3), `naskah23.json` (Part 4, tamat), gambarnya di `sekolah.js`.

Kampung Copas Episode 5: `naskah105.json`, gambarnya di `copas5.js`. Lagu pos rondanya asli, ada di `suara.py` (musik `ronda` dan `kaset`).

Kampung Copas Episode 6 dan 7: `naskah106.json` dan `naskah107.json`, gambarnya di `copas6.js` dan `copas7.js`.

Cover utama Kampung Copas: `node cover-utama.js` (tegak 1080x1920 dan lebar 1920x1080).

Kampung Copas Episode 8: `naskah108.json`, gambarnya di `copas8.js`.

Kampung Copas Episode 9: `naskah109.json`, gambarnya di `copas9.js`.

Kampung Copas Episode 10: `naskah110.json`, gambarnya di `copas10.js`.
