/* Urutan film contoh: satu baris = satu shot 8 detik. Ganti isinya untuk cerita baru.
   tokoh: urutan nama di assets/characters.json, yang pertama adalah pelaku gerakan */
export const DETIK = 8;
export const SHOT = [
  { gerak: 'kaget', malam: true, tokoh: ['Andi', 'Bambang'], judul: 'Kaget' },
  { gerak: 'masuk', malam: false, tokoh: ['Andi'], judul: 'Jalan Masuk' },
  { gerak: 'zoom', malam: false, tokoh: ['Bambang', 'Andi'], judul: 'Kamera Zoom In' },
  { gerak: 'geser', malam: false, tokoh: ['Andi', 'Bambang', 'Bu RT'], judul: 'Kamera Geser Kanan-Kiri' },
  { gerak: 'sembunyi', malam: true, tokoh: ['Andi', 'Bambang'], judul: 'Sembunyi', tempat: 'batu' },
  { gerak: 'ngintip', malam: true, tokoh: ['Andi', 'Bambang'], judul: 'Ngintip', tempat: 'batu' },
  { gerak: 'senter', malam: true, tokoh: ['Andi', 'Bambang'], judul: 'Senter' },
  { gerak: 'putar', malam: false, tokoh: ['Bu RT', 'Andi', 'Bambang'], judul: 'Kamera Muter 360' }
];
