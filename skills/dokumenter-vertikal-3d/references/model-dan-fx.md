# Model low-poly dan efek

Contoh kerja: `examples/lowpoly/`. Jangan pakai model realistis, Sculta, Blender, atau GLB.

## 1. Aturan bentuk low-poly
- Material: `MeshStandardMaterial({ flatShading: true, roughness: 1, metalness: 0 })`. Tanpa tekstur foto, tanpa kilap, tanpa tone mapping sinematik (`NoToneMapping`) supaya putih tetap putih.
- Jumlah segmen sedikit: silinder 6 sampai 8 sisi, bola `IcosahedronGeometry` detail 0 atau 1, batu `DodecahedronGeometry`.
- Kepala tokoh ±40% tinggi badan. Wajah hanya dua alis.
- Satu benda, satu warna khas. Bedakan tokoh lewat warna baju dan aksesoris.
- Barang di tangan ditempel ke grup lengan; arah lengan = sumbu -y, jadi memutar lengan ikut mengarahkan senter.
- Cone cahaya senter: `ConeGeometry` terbuka, transparan, `depthWrite: false`, berdampingan dengan `SpotLight` yang target-nya anak dari lengan yang sama.

**Daftar periksa**
- Kepala masih putih di Mode Malam (jangan pakai lampu biru pekat).
- Alis terlihat di semua shot yang menampilkan wajah.
- Kepala tokoh tidak saling menembus: jarak antartokoh minimal 0,9 satuan.
- Bulan, awan, dan nama tokoh tidak tertutup pohon atau terpotong tepi layar di awal shot.

---

# Arsip: teknik dari `examples/bintaro2/`

Bagian di bawah menjelaskan contoh lama yang realistis. Pakai hanya idenya (waktu kejadian, api, asap), dan gambar ulang bentuknya secara low-poly.

## 2. Kinematika di `story.js`
Semua waktu kejadian dalam detik narasi (`TC` benturan, `EXPLODE`, `BURN`, `CLEAN` lompatan waktu, `FLY` jalan layang) dan fungsi posisi murni: `krlX(v)` (melaju lalu mengerem 6 m/s² setelah benturan), `truckThrow(v)` (terpental ±22 m sambil berputar dan rebah), `roll1(v)` (gerbong terguling), `storyClock(v)` (jam di layar). Hitung titik benturan dari geometri (hidung kereta menyentuh tangki), bukan dikira-kira, supaya kontak terlihat di frame.

## 3. Penyok — `crushable(root, fn)`
Menyalin geometri setiap bagian dan menyiapkan versi penyok sekali di awal; `fn(p)` mengubah titik di ruang `root`. Hasilnya fungsi `on => …` yang menukar geometri tepat di detik benturan (deterministik, murah). Contoh: hidung kabin x > 7,2 dipadatkan ±50% plus noise; tangki truk dilekuk di sisi yang tertabrak.

## 4. Gosong dan berlubang — `burnable(root)`
Shader tambahan lewat `onBeforeCompile` di setiap material (disalin), memakai koordinat **lokal** supaya pola tidak "berenang" saat benda bergerak. Fungsi `(burn, hole, glow, t)`:
- `burn` 0..1: hangus menjalar dari titik acak (fbm), warna arang/abu, roughness → 0,97, metalness → 0.
- `hole` 0..1: panel terbakar tembus (`discard`); bagian dalam terlihat karena material dibuat `DoubleSide`.
- `glow`: tepi bara dan retakan menyala berkedip.
- Kaca pecah bertahap begitu panas; lampu padam.
Urutan yang meyakinkan: sedikit hangus segera setelah benturan → menjalar besar di kata "terbakar" → lubang menyusul 1–6 dtk kemudian. Saat lompatan waktu ("hari ini") semua kembali 0 dan kendaraan disembunyikan.

## 5. Api, asap, bola api, bara — `makeFire(seed, kind, N, size)`
Billboard instanced, satu shader, empat jenis: 0 nyala (additive), 1 asap (normal blending, gelap), 2 bola api (sekali), 3 bara. `uExt` menyebar titik lahir sepanjang benda yang terbakar (tangki 2,6×2,2; gerbong 7,5×1,2; genangan 4×3). Satu "api" = nyala 260 + asap 170 + bola 90 + bara 160 + PointLight.

Angka yang akhirnya tidak membuat layar putih:
| Parameter | Nilai |
|---|---|
| alpha nyala | ×0,2 di fragment, ukuran mengecil seiring umur |
| bola api | alpha 0,08, warna ×0,5, radius 3×size |
| asap | alpha 0,95, gelap, naik sampai ±48 m, hanyut ke samping (`ph²·16`) |
| PointLight | `pow·(70 + kedip)` + kilat 700 yang meluruh dalam 1,2 dtk |
| tambahan eksposur | benturan 0,9, ledakan 0,5 |

**Logika api:** benda berisi bahan bakar menyala **di detik benturan** — bola api + genangan bensin di titik tabrakan, truk terbakar saat melayang, kabin menyala kecil 0,2 dtk kemudian lalu membesar. Jangan menunda api sampai kata "ledakan"; pengguna langsung mengoreksi hal ini.

## 6. Orang di adegan kecelakaan
Awak dan penumpang terlihat sebelum benturan (memberi wajah pada cerita: awak di kabin, penumpang berjalan ke gerbong belakang). Tepat di `TC` mereka disembunyikan. Sesudahnya hanya api, asap, kerangka gosong, dan kerumunan dari jauh.
