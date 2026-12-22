/* Pemutar film low-poly: renderAt(t), pilihan animasi dan langit, ekspor MP4. Pola sama dengan contoh lain. */
import * as THREE from 'three';
import { Muxer, ArrayBufferTarget } from 'mp4-muxer';
import data from '../../../../../assets/characters.json';
import { buatPanggung } from './lowpoly.js';
import { SHOT, DETIK } from './story.js';

const Q = new URLSearchParams(location.search), RENDER = Q.has('render'), SCALE = +(Q.get('scale') || 1), O = 0;
const RW = Math.round(1080 * SCALE / 2) * 2, RH = Math.round(1920 * SCALE / 2) * 2, DURATION = SHOT.length * DETIK;
const canvas = document.getElementById('c'), x2 = canvas.getContext('2d'), kanvas3D = document.createElement('canvas');
canvas.width = RW; canvas.height = RH;
const panggung = buatPanggung(THREE, kanvas3D); panggung.ukuran(RW, RH);
window.panggung = panggung; window.panggungKanvas = () => kanvas3D;

let langitPaksa = null, terpasang = '';
export const dataShot = (s, malam = s.malam) => ({ kat: 'drama', malam, gerak: s.gerak, tempat: s.tempat, orang: s.tokoh.map(n => {
  const k = data.karakter.find(k => k.nama === n);
  return { nama: k.nama, baju: k.baju, ekspresi: k.ekspresi, aksesoris: [...k.aksesoris, ...(malam ? k.aksesorisMalam : [])] };
}) });

function renderAt(t) {
  const i = Math.min(SHOT.length - 1, Math.max(0, Math.floor(t / DETIK))), s = SHOT[i], malam = langitPaksa ?? s.malam, kunci = `${i}|${malam}`, tt = Math.min(DETIK, t - i * DETIK);
  if (kunci !== terpasang) { terpasang = kunci; panggung.atur(dataShot(s, malam)); segarTombol(i, malam); }
  panggung.gambar(tt, t);
  x2.setTransform(1, 0, 0, 1, 0, 0); x2.drawImage(kanvas3D, 0, 0, RW, RH); x2.setTransform(RW / 1080, 0, 0, RH / 1920, 0, 0);
  const a = Math.min(1, tt / 0.3, (DETIK - tt) / 0.3); x2.globalAlpha = Math.max(0, a);
  x2.font = '700 64px Inter, sans-serif'; x2.textAlign = 'center'; const w = x2.measureText(s.judul).width + 90;
  x2.fillStyle = '#10151fe0'; x2.beginPath(); x2.roundRect(540 - w / 2, 1560, w, 116, 30); x2.fill(); x2.fillStyle = '#fff'; x2.fillText(s.judul, 540, 1640); x2.globalAlpha = 1;
}

/* Tombol tambahan: pilih animasi, toggle Mode Siang / Mode Malam */
let tombol = [], togel = [];
function segarTombol(i, malam) { tombol.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); togel.forEach((b, j) => b.setAttribute('aria-pressed', !!j === malam)); }
function pasangTombol() {
  const gaya = document.createElement('style'); gaya.textContent = '#ui button[aria-pressed=true]{background:#7cc653;color:#10151f;border-color:#7cc653}.baris2{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;width:100%}canvas{width:min(96vw,calc((100vh - 250px)*.5625))!important}'; document.head.append(gaya);
  const baris = (isi, klik) => { const d = document.createElement('div'); d.className = 'baris2'; $('ui').prepend(d); return isi.map((t, i) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { if (!busy) klik(i); }; d.append(b); return b; }); };
  tombol = baris(SHOT.map(s => s.judul), i => { T = i * DETIK; langitPaksa = null; terpasang = ''; $('seek').value = T; setPlay(true); renderAt(T); });
  togel = baris(['Mode Siang', 'Mode Malam'], i => { langitPaksa = !!i; renderAt(T); });
}

const $ = id => document.getElementById(id);
let playing = false, T = 0, last = 0, voBuf = null, voEl = null, busy = false;
window.DURATION = DURATION;
window.renderAt = renderAt;
window.ready = Promise.all([document.fonts.load('700 30px Inter'), document.fonts.ready]).then(() => { renderAt(+(Q.get('t') || 0)); return true; });

function setPlay(p) {
  playing = p; $('play').textContent = p ? 'Jeda' : 'Putar';
  if (voEl) { if (p && T >= O && T < O + voEl.duration) { voEl.currentTime = T - O; voEl.play(); } else voEl.pause(); }
  last = performance.now();
}
function loop(now) {
  requestAnimationFrame(loop);
  if (!playing || busy) return;
  const dt = Math.min((now - last) / 1000, 0.5); last = now; T += dt;
  if (voEl) {
    const v = T - O;
    if (v >= 0 && v < voEl.duration) { if (voEl.paused) { voEl.currentTime = v; voEl.play(); } else if (!voEl.seeking) T = O + voEl.currentTime; }
  }
  if (T >= DURATION) { T = DURATION; setPlay(false); }
  renderAt(T); $('seek').value = T; stamp();
}
const stamp = () => { $('time').textContent = `${T.toFixed(1)} / ${DURATION} dtk`; };

async function loadVO(file) {
  const bytes = await file.arrayBuffer();
  const ac = new AudioContext(); voBuf = await ac.decodeAudioData(bytes.slice(0)); ac.close();
  voEl = new Audio(URL.createObjectURL(file)); voEl.preload = 'auto';
  $('status').textContent = `Narasi dimuat: ${voBuf.duration.toFixed(1)} dtk.`;
}

async function exportMP4() {
  if (busy) return;
  if (!('VideoEncoder' in window)) { $('status').textContent = 'Browser ini tidak mendukung ekspor. Pakai Chrome atau Edge terbaru di komputer.'; return; }
  setPlay(false); busy = true; $('export').disabled = $('fps').disabled = $('res').disabled = true;
  try {
    const fps = +$('fps').value, dur = Math.min(DURATION, +(Q.get('limit') || DURATION)), total = Math.round(dur * fps);
    let vcfg = null, vName = 'avc';
    for (const codec of ['avc1.640034', 'avc1.640033', 'avc1.640032', 'avc1.64002a', 'avc1.4d002a', 'avc1.42002a']) {
      const c = { codec, width: RW, height: RH, bitrate: Math.min(14e6 * fps / 30 * SCALE * SCALE, 50e6), framerate: fps };
      if ((await VideoEncoder.isConfigSupported(c)).supported) { vcfg = c; break; }
    }
    if (!vcfg) {
      const c = { codec: 'vp09.00.40.08', width: RW, height: RH, bitrate: 14e6, framerate: fps };
      if ((await VideoEncoder.isConfigSupported(c)).supported) { vcfg = c; vName = 'vp9'; }
    }
    if (!vcfg) throw new Error('Encoder video tidak tersedia di browser ini.');
    let acfg = null, aName = 'aac';
    if (voBuf && 'AudioEncoder' in window) for (const [codec, name] of [['mp4a.40.2', 'aac'], ['opus', 'opus']]) {
      const c = { codec, sampleRate: 48000, numberOfChannels: 2, bitrate: 192000 };
      if ((await AudioEncoder.isConfigSupported(c)).supported) { acfg = c; aName = name; break; }
    }
    const withAudio = !!acfg;
    const muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: vName, width: RW, height: RH, frameRate: fps }, ...(withAudio ? { audio: { codec: aName, sampleRate: 48000, numberOfChannels: 2 } } : {}), fastStart: 'in-memory' });
    let err = null;
    const ve = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: e => { err = e; } }); ve.configure(vcfg);
    if (withAudio) {
      const off = new OfflineAudioContext(2, Math.ceil(dur * 48000), 48000), src = off.createBufferSource(); src.buffer = voBuf; src.connect(off.destination); src.start(O);
      const mix = await off.startRendering();
      const ae = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: e => { err = e; } }); ae.configure(acfg);
      for (let i = 0; i < mix.length; i += 4800) {
        const n = Math.min(4800, mix.length - i), data = new Float32Array(n * 2);
        data.set(mix.getChannelData(0).subarray(i, i + n), 0); data.set(mix.getChannelData(1).subarray(i, i + n), n);
        const ad = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / 48000 * 1e6), data }); ae.encode(ad); ad.close();
      }
      await ae.flush();
    }
    for (let i = 0; i < total; i++) {
      if (err) throw err;
      renderAt(i / fps);
      const f = new VideoFrame(canvas, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) });
      ve.encode(f, { keyFrame: i % (fps * 2) === 0 }); f.close();
      while (ve.encodeQueueSize > 4) await new Promise(r => setTimeout(r, 5));
      if (i % 5 === 0) { $('status').textContent = `Merender frame ${i} / ${total} (${(i / total * 100).toFixed(0)}%) — biarkan tab ini terbuka.`; await new Promise(r => setTimeout(r, 0)); }
    }
    await ve.flush(); if (err) throw err; muxer.finalize();
    const url = URL.createObjectURL(new Blob([muxer.target.buffer], { type: 'video/mp4' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `Low-Poly Rumah Bekas ${RW}x${RH} ${fps}fps.mp4` }); a.click();
    $('status').textContent = `Selesai: MP4 ${RW}×${RH}, ${fps} fps` + (withAudio ? ', dengan narasi.' : ', tanpa suara.');
  } catch (e) { $('status').textContent = 'Ekspor gagal: ' + e.message; }
  busy = false; $('export').disabled = $('fps').disabled = $('res').disabled = false;
}

if (RENDER) document.body.classList.add('render');
else {
  $('play').onclick = () => { if (T >= DURATION - 0.05) T = 0; setPlay(!playing); };
  $('seek').max = DURATION;
  $('seek').oninput = e => { if (busy) return; T = +e.target.value; setPlay(false); renderAt(T); stamp(); };
  $('vo').onchange = e => e.target.files[0] && loadVO(e.target.files[0]).catch(() => { $('status').textContent = 'File audio tidak bisa dibaca.'; });
  $('export').onclick = exportMP4; $('export').textContent = `Ekspor MP4 ${RW}×${RH}`;
  // 4K 120 fps tak bisa diputar real-time (decode Apple M2 ±0,87×) -> jadi slow motion di player
  if (SCALE >= 2) $('fps').querySelector('option:last-child').remove();
  $('res').value = String(SCALE); $('res').onchange = e => { Q.set('scale', e.target.value); location.search = Q; };
  pasangTombol(); terpasang = ''; stamp(); requestAnimationFrame(loop);
  if (window.VO_B64) loadVO(new File([Uint8Array.from(atob(window.VO_B64), c => c.charCodeAt(0))], 'narasi.mp3', { type: 'audio/mpeg' }))
    .catch(() => { $('status').textContent = 'Narasi tertanam tidak bisa dibaca. Pakai tombol Ganti narasi.'; });
}
