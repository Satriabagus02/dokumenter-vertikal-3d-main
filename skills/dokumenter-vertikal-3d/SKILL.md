---
name: dokumenter-vertikal-3d
description: Membuat motion graphic dokumenter vertikal 9:16 di Three.js (satu file HTML, ekspor MP4 1080p/2K/4K bersuara) tentang suatu tempat atau peristiwa — bencana, kecelakaan, tragedi, sejarah kota — dengan riset, naskah ber-hook kuat, narasi VO ElevenLabs yang dikunci per kata, karakter dan dunia 3D low-poly gaya jadibelajar.io (kepala kotak putih, wajah hanya dua alis, flat shading, dibuat prosedural di Three.js), SFX, dan caption TikTok/YouTube. Pakai setiap kali diminta video dokumenter 3D, animasi low-poly dengan tokoh Andi, Bambang, dan Bu RT, explainer sejarah atau bencana untuk Reels/TikTok/Shorts, lanjutan "part 2" dari video sebelumnya, atau "seperti video Lumpur Lapindo / Tragedi Bintaro", meski pengguna tidak menyebut Three.js.
---

# Dokumenter Vertikal 3D (Three.js)

Satu file HTML yang memutar film 9:16 dan bisa mengekspor MP4 bersuara langsung dari browser.

**Gaya wajib: 3D low-poly jadibelajar.io.** Jangan membuat atau memakai model 3D realistis, model Sculta, model Blender, atau file GLB. Semua karakter dan benda dibuat prosedural di Three.js dengan `MeshStandardMaterial({ flatShading: true, roughness: 1, metalness: 0 })`.

**Selalu mulai dari `examples/lowpoly/`**, jangan menulis dari nol. Dua contoh lama hanya arsip teknik:

| Contoh | Pakai untuk |
|---|---|
| `examples/lowpoly/` | **titik awal semua video baru**: karakter, dunia, 8 animasi, Mode Siang/Malam, ekspor MP4 |
| `examples/lapindo/`, `examples/bintaro2/` | arsip. Boleh dicontek untuk naskah terkunci per kata, teks narasi, kurva keadaan, dan audio. **Jangan** ambil model, shader, atau GLB-nya |

## Karakter low-poly

`createLowPolyCharacter(nama, warnaBaju, aksesoris)` di `examples/lowpoly/src/lowpoly.js` mengembalikan `THREE.Group`. Data tokoh bawaan ada di `assets/characters.json` (akar repo).

- **Kepala**: kotak besar bersudut bulat, putih `0xffffff`.
- **Muka**: HANYA dua garis alis hitam. Tidak ada mata, hidung, mulut, atau kumis.
- **Badan**: kapsul kecil sewarna baju. **Tangan**: kapsul kecil putih. **Kaki**: kotak kecil gelap.
- **Nama**: Sprite di atas kepala.
- **Aksesoris**: `ransel`, `senter`, `ht`, `sapu`, `sanggul`, `daster`, `rambut`, `rambutPanjang`, `jilbab`, `peci`. Tulis `{ jenis, warna }` untuk warna sendiri.

| Ekspresi | Posisi alis |
|---|---|
| `normal` | datar |
| `takut` / `kaget` | naik, miring ke dalam |
| `marah` / `jutek` | turun miring |
| `sedih` | turun ke dalam |

| Tokoh bawaan | Peran | Ciri |
|---|---|---|
| Andi | Korban | baju hijau `0x2e7d32`, ransel oranye, senter (SpotLight + cone kuning) di Mode Malam |
| Bambang | Pelaku | baju merah `0xc62828`, alis jutek, HT hitam |
| Bu RT | Penengah | daster ungu, rambut sanggul, sapu |

Pakai tiga nama itu hanya bila pengguna memintanya. Untuk video lain, buat nama baru yang belum pernah dipakai, dengan warna baju dan aksesoris yang berbeda tiap tokoh dan **sama di semua scene**.

## Dunia low-poly

Rumput kotak-kotak hijau tua/muda, batu `DodecahedronGeometry` abu-abu dan pagar hitam untuk sembunyi, Rumah Bekas kayu gelap dengan atap jebol. Dua mode langit lewat `malam: true/false`:
- **Siang**: gradasi biru cerah, awan Icosahedron putih gepeng.
- **Malam / Horor**: biru tua, bulan sabit kuning, bintang kecil, kabut.

## Animasi

Pilih lewat `gerak`; orang pertama di daftar `orang` adalah pelakunya. Satu shot = 8 detik.

| `gerak` | Yang terjadi |
|---|---|
| `masuk` | geser dari kiri ke kanan, kaki naik-turun kaku |
| `sembunyi` | geser ke balik batu atau pagar (`tempat`), kepala turun sedikit |
| `ngintip` | kepala muncul dari balik batu atau pagar, naik-turun 2x |
| `senter` | SpotLight di tangan menyala, cone goyang kiri-kanan |
| `kaget` | lompat 0,3, alis jadi takut, kepala mundur |
| `zoom`, `geser`, `putar` | kamera zoom in, geser kanan-kiri, muter 360 pelan |

## Prinsip

1. **Satu dunia, satu tempat.** Satu set 3D tetap sepanjang film; ceritanya adalah perubahan tempat itu. Boleh satu sisipan diorama di posisi Y terpisah.
2. **Suara dulu, gambar menyusul.** Naskah → VO → timestamp per kata → baru shot. Potongan kamera di awal kalimat; kejadian visual tepat di kata yang menyebutnya.
3. **Deterministik dari `t`.** `renderAt(t)` tanpa keadaan tersimpan, tanpa `Math.random()` saat render. Inilah yang membuat seek, pratinjau, dan ekspor (berapa pun fps-nya) identik.
4. **Subjek besar.** Objek utama mengisi 40–70% frame vertikal. Wide shot hanya untuk skala.
5. **Teks dibaca, bukan dihias.** Narasi di sepertiga bawah dengan kata aktif menyala; satu angka/judul besar per momen di atas.
6. **Faktual dan berimbang.** Angka yang sumbernya beda ditulis sebagai rentang ("7–9", "menurut satu laporan"). Klaim diperdebatkan disajikan dua sisi. Tutup dengan "Visualisasi ilustratif, bukan rekonstruksi berskala."
7. **Dunia ikut fakta, sampai hari ini.** Setiap perubahan di dunia harus benar secara sejarah, termasuk yang *hilang* belakangan. Contoh: setelah jalan layang 2018 dibangun, palang pintu, sinyal, dan pos jaga sudah tidak ada dan perlintasan ditutup — riset kondisi sekarang, jangan biarkan properti lama tetap tampil.
8. **Dramatis, tidak grafis.** Emosi lewat posisi alis, lompatan, dan kamera. Tidak ada tubuh terluka.

## Gerbang persetujuan

Pengguna ingin mengecek di setiap tahap mahal. Berhenti dan minta konfirmasi setelah: **(1) riset + naskah**, **(2) tokoh dan dunia low-poly** (kirim satu frame siang dan satu frame malam), lalu lanjutkan VO → dunia → SFX → ekspor sambil mengirim hasil tiap tahap. Jangan memakai kredit ElevenLabs sebelum naskah disetujui.

## Alur kerja

### 1. Riset dan naskah
- Web search: tanggal, jam, lokasi, kronologi, penyebab (dan perdebatannya), angka dampak, nama korban/awak bila publik, dan **kondisi lokasi hari ini**. Simpan sumbernya.
- Naskah 70–90 detik (150–200 kata). Hook dan retensi adalah syarat, bukan bonus — target pengguna: hook 10/10, retensi > 80%. Formula hook, struktur, dan contoh naskah lengkap: `references/naskah-dan-narasi.md`.
- Kirim naskah + tabel sumber ke pengguna dan tunggu persetujuan.

### 2. Tokoh dan benda low-poly
- Buat DAFTAR KARAKTER dulu (nama, umur, peran, ciri fisik, sifat), lalu tulis ke `characters.json`.
- Benda baru (kendaraan, bangunan) disusun dari Box, Cylinder, Cone, Dodecahedron, dan Extrude, memakai `mat()` dan `jala()` di `lowpoly.js`. Yang penting siluet dan satu warna khas, bukan detail.
- Foto rujukan dari pengguna dipakai untuk siluet dan warna saja, bukan untuk ditiru secara realistis.
Aturan bentuk dan daftar periksanya: `references/model-dan-fx.md`.

### 3. Narasi (ElevenLabs)
- `account_get_usage` dulu; panggil dengan `estimate_only: true` untuk melihat biaya; `generations_count: 1`.
- **Satu panggilan = satu tagihan.** Jangan memanggil ulang untuk "mencoba lagi"; cek status dengan `creative_get_flow_run_status`.
- Suara: `creative_list_voices` (bahasa naskah, `search="documentary narrator"`), dalam dan tenang. `creative_generate_speech`, `model_id: eleven_v4`, tag `[calm, serious documentary narrator]`.
- Unduh hasilnya langsung dengan `curl` dari URL hasil (di aplikasi desktop ini berhasil). Hanya kalau host diblokir, minta pengguna mengunduh.
- Timestamp: `creative_transcribe_audio` → `words.json` → `python3 scripts/words_to_script.py words.json 1.2 <durasi_vo+7> > src/script.js`. Cocokkan jeda: `ffmpeg -i vo.mp3 -af silencedetect=noise=-38dB:d=0.25 -f null - 2>&1 | grep silence_end`.

### 4. Bangun dunia
Salin `examples/lowpoly/` ke folder proyek, salin `assets/characters.json` ke `src/`, dan ubah baris import di `src/main.js` menjadi `./characters.json`. Lalu `npm i three@0.170.0 esbuild mp4-muxer@5 @fontsource/fraunces @fontsource/inter`. Struktur file dan apa yang diganti: `references/arsitektur.md`.
- Urutan shot, tokoh, dan mode langit ada di `src/story.js`. Dunia, tokoh, dan animasi ada di `src/lowpoly.js`.
- `lowpoly.js` berdiri sendiri dan menerima `THREE` sebagai argumen, jadi `buatPanggung` bisa ditempel utuh ke HTML lain (Bank Video AI memakainya dengan cara ini).

### 5. Shot list
Satu baris di `SHOT` (`src/story.js`): `{ gerak, malam, tempat, tokoh: [...], judul }`. Hook memakai `kaget` atau `senter` di 3 detik pertama. Narasi yang dikunci per kata dan teks aktif dicontek dari `main.js` dan `overlay.js` di `examples/lapindo/`.

### 6. Periksa frame, lalu perbaiki
`python3 scripts/build.py <proyek> "<Judul>"` → `python3 scripts/shot.py "<Judul>.html" r1 0.4 <detik...>` → contact sheet. Lihat 8–16 frame di momen terpadat. Folder baru tiap putaran (r2, r3…). Daftar kesalahan yang sudah pernah terjadi: `references/gaya-visual.md` — cek setiap putaran. Baris `ERR` dari `shot.py` = shader/JS error, perbaiki dulu.

### 7. Efek suara
Setelah gambar disetujui: daftar SFX per detik narasi, generate di ElevenLabs (`eleven_text_to_sound_v3`, ±8 kredit per klip), pakai ulang klip dari proyek sebelumnya bila cocok, lalu `scripts/mix_sfx.py`. Kirim cuplikan audio di sekitar puncak supaya pengguna bisa dengar tanpa membuka HTML. Detail: `references/naskah-dan-narasi.md` → Efek suara.

### 8. Tanam suara dan uji ekspor
`python3 scripts/build.py <proyek> "<Judul>" mix.mp3`. HTML punya pilihan resolusi (1080p / 2K / 4K, halaman dimuat ulang dengan `?scale=`) dan fps (30 / 60 / 120; 120 disembunyikan di 4K karena tidak bisa diputar real-time). Uji: buka dengan `?limit=2`, pilih resolusi/fps, klik ekspor lewat Playwright, lalu `ffprobe` — cek **durasi**, `nb_frames`, `r_frame_rate`, dan ada stream audio.

### 9. Serahkan + caption
Serahkan HTML: buka di Chrome/Edge komputer → pilih resolusi & fps → Ekspor MP4. Sarankan **4K 60 fps** untuk upload. Tawarkan caption TikTok + YouTube (template di `references/naskah-dan-narasi.md`). Render di server (`scripts/render.py`) hanya bila diminta; tanpa GPU makan 1,5–2,5 jam.

## Yang harus disampaikan ke pengguna
- Sumber setiap angka, dan mana yang diperdebatkan atau berbeda antarsumber.
- Apa yang sudah dicek (frame diam, uji ekspor, angka loudness) dan yang belum (gerak penuh, mendengar mix, pelafalan nama di VO).
- Gaya low-poly, bukan fotorealistis; jarak dan skala dipadatkan.
- Kredit ElevenLabs yang terpakai dan sisanya. Untuk upload: centang label konten AI/sintetis (suara narator AI).
