# Video cerita kartun 2D

Seri contoh: "Salah Jas". Ukuran 1080x1920, 30 fps.

- `naskah.json`: judul, dialog, dan suara tiap tokoh
- `suara.py`: membuat suara, musik, dan efek (`pip install edge-tts numpy`, perlu ffmpeg)
- `gambar.js`: tokoh, latar, dan gerakan tiap adegan
- `render.js`: menyusun video (`npm i playwright`)

Jalankan `python suara.py`, lalu `node render.js`. Hasilnya `build/video.mp4`.

Font Baloo 2 berlisensi OFL (`OFL-Baloo2.txt`).
