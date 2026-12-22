# Dokumenter Vertikal 3D (Three.js)

Skill Claude Code untuk membuat **animasi dokumenter vertikal 9:16 gaya 3D low-poly jadibelajar.io** di Three.js — satu file HTML yang bisa diputar dan diekspor ke MP4 bersuara (1080p / 2K / 4K, 30 / 60 / 120 fps) langsung dari browser.

![Mode Siang dan Mode Malam: Andi, Bambang, dan Bu RT di depan Rumah Bekas](assets/preview-lowpoly.jpg)

Coba langsung: unduh [`lowpoly.html`](skills/dokumenter-vertikal-3d/examples/lowpoly/lowpoly.html), lalu buka di Chrome atau Edge. Bisa jalan tanpa internet.

## Karakter

Kepala kotak putih, wajah hanya dua alis hitam. Emosi dibaca dari posisi alis: datar (normal), naik miring ke dalam (takut), turun miring (marah), turun ke dalam (sedih).

| Tokoh | Peran | Ciri |
|---|---|---|
| **Andi** | Korban | baju hijau, tas ransel oranye, memegang senter di Mode Malam |
| **Bambang** | Pelaku | baju merah, alis jutek, memegang HT |
| **Bu RT** | Penengah | daster ungu, rambut sanggul, membawa sapu |

Datanya di [`assets/characters.json`](assets/characters.json). Tokoh baru cukup satu baris:

```js
const p = buatPanggung(THREE, canvas);
const sari = p.createLowPolyCharacter('Sari', 0xf9a825, ['jilbab', 'ransel']);
```

## Dunia dan animasi

- **Dunia**: rumput kotak-kotak, batu, pagar hitam, Rumah Bekas beratap jebol. Mode Siang (awan low-poly) dan Mode Malam / Horor (bulan sabit, bintang, kabut).
- **Animasi**: Jalan Masuk, Sembunyi, Ngintip, Senter, Kaget, Kamera Zoom In, Kamera Geser Kanan-Kiri, Kamera Muter 360.

## Isi repo

```
.claude-plugin/plugin.json          # manifest plugin
assets/
  characters.json                   # data karakter: nama, warna baju, aksesoris, ekspresi
  preview-lowpoly.jpg               # tangkapan layar dari examples/lowpoly
skills/dokumenter-vertikal-3d/
  SKILL.md                          # instruksi & alur kerja skill
  references/
    arsitektur.md                   # struktur file, renderAt(t), ekspor
    gaya-visual.md                  # kamera, cahaya, shader, daftar kesalahan
    naskah-dan-narasi.md            # riset, hook & retensi, VO, SFX, caption
    model-dan-fx.md                 # aturan bentuk low-poly, daftar periksa
  scripts/
    build.py                        # gabung src/*.js (+ .glb) menjadi satu HTML
    render.py                       # render frame / ekspor di server
    shot.py                         # cek komposisi per shot
    words_to_script.py              # timestamp kata -> script.js
    mix_sfx.py                      # campur SFX ke narasi (ducking, onset, loop)
  examples/lowpoly/                 # titik awal semua video baru
    lowpoly.html                    # hasil jadi, tinggal dibuka
    src/  lowpoly.js story.js main.js
  examples/lapindo/src/             # arsip gaya lama: Lumpur Lapindo
  examples/bintaro2/                # arsip gaya lama: Tragedi Bintaro II
    src/  story.js world.js main.js fx.js overlay.js script.js shared.js
    models/  krl_kabin.glb krl_tengah.glb truk_tangki.glb props.glb
```

## Cara pakai

Repo ini adalah plugin/skill Claude Code. Pasang foldernya sebagai plugin, lalu minta:

> Buat video dokumenter 3D tentang [TOPIK] di [LOKASI]

Skill mulai dari `examples/lowpoly/`, menyalin foldernya, lalu mengganti tokoh, dunia, naskah, dan shot sesuai topik. Skill berhenti untuk minta persetujuan setelah naskah dan setelah tokoh jadi.

Alat yang dipakai bila tersedia: ElevenLabs (narasi + SFX). Semua model dibuat prosedural di Three.js, tanpa Sculta, Blender, atau GLB.

## Prinsip utama

1. **Satu dunia, satu tempat** — set 3D yang sama berubah sepanjang film, bukan ganti set per adegan.
2. **Suara dulu, gambar menyusul** — VO dan timestamp per kata ditentukan sebelum shot.
3. **Deterministik dari `t`** — `renderAt(t)` menggambar frame tanpa state, sehingga seek, preview, dan ekspor identik.
4. **Subjek besar** — objek utama mengisi 40–70% frame vertikal.
5. **Faktual dan berimbang** — riset dulu, sajikan dua sisi bila diperdebatkan, tutup dengan "Visualisasi ilustratif".
6. **Hook 10/10, retensi > 80%** — fakta paling mengejutkan di kalimat pertama, kilas maju ke puncak, kalimat penutup menggemakan hook.
7. **Dramatis, tidak grafis** — emosi lewat alis, gerak, dan kamera; tidak ada tubuh terluka.

## Contoh

- `examples/lowpoly/`: delapan animasi low-poly dengan Andi, Bambang, dan Bu RT, siang dan malam, lengkap dengan ekspor MP4.
- `examples/lapindo/` dan `examples/bintaro2/`: arsip gaya lama. Disimpan untuk teknik naskah, teks, dan audio; modelnya tidak dipakai lagi.

---

Visualisasi ilustratif, bukan rekonstruksi berskala.
