/* Panggung low-poly: karakter kepala kotak putih, dunia grid rumput, 8 animasi.
   Fungsi ini berdiri sendiri (tanpa import) supaya bisa ditempel utuh ke file HTML mana pun:
     const p = buatPanggung(THREE, canvas); p.ukuran(1080, 1920); p.atur(data); p.gambar(t);
   gambar(t) deterministik: detik yang sama selalu menghasilkan gambar yang sama. */
export function buatPanggung(T, kanvas) {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const halus = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const acak = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  const segitiga = x => Math.abs(((x % 1) + 1) % 1 * 2 - 1); // gelombang patah-patah untuk langkah kaku

  /* ----- alat dasar: semua material MeshStandardMaterial flatShading, tanpa kilap ----- */
  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 1, metalness: 0, flatShading: true, ...o });
  const jala = (g, m, x, y, z, induk) => { const b = new T.Mesh(g, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; induk.add(b); return b; };
  const kotak = (w, h, d) => new T.BoxGeometry(w, h, d);
  const kosongkan = g => { g.traverse(o => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } if (o.isLight) o.dispose?.(); }); layar.remove(g); };
  function kotakBulat(w, h, d, r) { // BoxGeometry yang sudutnya dibulatkan
    const n = 5, g = new T.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, v = new T.Vector3(), a = new T.Vector3(), s = 0.5 / n;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); a.set(v.x - Math.sign(v.x) * s, v.y - Math.sign(v.y) * s, v.z - Math.sign(v.z) * s).normalize();
      p.setXYZ(i, Math.sign(v.x) * (w / 2 - r) + a.x * r, Math.sign(v.y) * (h / 2 - r) + a.y * r, Math.sign(v.z) * (d / 2 - r) + a.z * r);
    }
    g.computeVertexNormals(); return g;
  }

  /* ----- KARAKTER ----- */
  // Posisi alis: y = naik/turun, dalam = geser ke tengah, miring > 0 = ujung dalam naik, < 0 = ujung dalam turun
  const EKSPRESI = {
    normal: { y: 0, dalam: 0, miring: 0 },
    takut: { y: 0.13, dalam: 0.02, miring: 0.5 },
    marah: { y: -0.07, dalam: 0.03, miring: -0.5 },
    sedih: { y: -0.09, dalam: 0.05, miring: 0.34 }
  };
  EKSPRESI.kaget = EKSPRESI.takut; EKSPRESI.jutek = EKSPRESI.marah;

  function papanNama(teks, warna) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 112; const x = c.getContext('2d'); let u = 62;
    do { u -= 4; x.font = `800 ${u}px "Plus Jakarta Sans",Inter,system-ui,sans-serif`; } while (x.measureText(teks).width > 430 && u > 22);
    const w = Math.min(500, x.measureText(teks).width + 60);
    x.fillStyle = '#10151fe6'; x.beginPath(); x.roundRect(256 - w / 2, 8, w, 90, 24); x.fill(); x.fillStyle = warna; x.fillRect(256 - w / 2 + 24, 85, w - 48, 7);
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(teks, 256, 48, 460);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false })); s.scale.set(1.2, 0.2625, 1); s.renderOrder = 9; return s;
  }

  /* createLowPolyCharacter('Andi', 0x2e7d32, ['ransel', 'senter'])
     aksesoris: ransel, senter, ht, sapu, sanggul, daster, rambut, rambutPanjang, jilbab, peci.
     Tulis 'ransel' untuk warna bawaan atau { jenis: 'ransel', warna: '#ef6c00' } untuk warna sendiri.
     Hasilnya THREE.Group menghadap +z. Bagiannya ada di userData: ekspresi(nama, k), nyala(on), kepala, lengan, kaki, badan. */
  function createLowPolyCharacter(nama, warnaBaju, aksesoris = []) {
    const g = new T.Group(), badan = new T.Group(); g.name = nama; g.add(badan);
    const punya = {}; for (const a of aksesoris) { const o = typeof a === 'string' ? { jenis: a } : a; punya[o.jenis] = o.warna || true; }
    const warna = (j, bawaan) => punya[j] === true || !punya[j] ? bawaan : punya[j];
    const putih = mat(0xffffff), hitam = mat(0x15161a), gelap = mat(0x2a2d36), baju = mat(warnaBaju);

    const kaki = [-1, 1].map(s => jala(kotak(0.17, 0.26, 0.22), gelap, s * 0.13, 0.13, 0.01, badan));
    if (punya.daster) jala(new T.CylinderGeometry(0.2, 0.38, 0.78, 8), baju, 0, 0.61, 0, badan);
    else jala(new T.CapsuleGeometry(0.26, 0.34, 2, 8), baju, 0, 0.63, 0, badan);
    const lengan = [-1, 1].map(s => {
      const p = new T.Group(); p.position.set(s * 0.29, 0.88, 0); badan.add(p);
      jala(new T.CapsuleGeometry(0.075, 0.26, 2, 6), putih, 0, -0.18, 0, p); p.userData = { x: 0, z: s * 0.28 }; return p;
    });

    const kepala = new T.Group(); kepala.position.y = 1.36; badan.add(kepala);
    jala(kotakBulat(0.8, 0.7, 0.66, 0.11), putih, 0, 0, 0, kepala);
    const alis = [-1, 1].map(() => { const a = jala(kotak(0.2, 0.05, 0.03), hitam, 0, 0, 0.335, kepala); a.castShadow = false; return a; });
    const ekspresi = (n, k = 1, dari = 'normal') => {
      const a = EKSPRESI[dari] || EKSPRESI.normal, b = EKSPRESI[n] || EKSPRESI.normal, m = f => lerp(a[f], b[f], k);
      alis.forEach((o, i) => { const s = i ? 1 : -1; o.position.x = s * (0.18 - m('dalam')); o.position.y = 0.05 + m('y'); o.rotation.z = -s * m('miring'); });
    };
    ekspresi('normal');

    if (punya.rambut || punya.rambutPanjang) {
      const r = mat(warna(punya.rambutPanjang ? 'rambutPanjang' : 'rambut', '#24262b'));
      jala(kotakBulat(0.86, 0.2, 0.72, 0.08), r, 0, 0.31, -0.02, kepala); jala(kotakBulat(0.86, punya.rambutPanjang ? 0.86 : 0.42, 0.16, 0.07), r, 0, punya.rambutPanjang ? -0.03 : 0.17, -0.3, kepala);
    }
    if (punya.jilbab) { const j = mat(warna('jilbab', '#dcc9a3')); jala(kotakBulat(0.94, 0.84, 0.62, 0.14), j, 0, 0.02, -0.09, kepala); jala(new T.CylinderGeometry(0.24, 0.42, 0.34, 8), j, 0, -0.45, 0, kepala); }
    if (punya.peci) jala(kotakBulat(0.62, 0.2, 0.54, 0.05), mat(warna('peci', '#15171b')), 0, 0.42, 0, kepala);
    if (punya.sanggul) { const r = mat(warna('sanggul', '#17181c')); jala(new T.IcosahedronGeometry(0.17, 1), r, 0, 0.46, -0.06, kepala); if (!punya.rambut) jala(kotakBulat(0.83, 0.28, 0.69, 0.11), r, 0, 0.235, -0.01, kepala); }
    if (punya.ransel) {
      const o = mat(warna('ransel', '#ef6c00')); jala(kotak(0.52, 0.58, 0.24), o, 0, 0.7, -0.34, badan); jala(kotak(0.36, 0.22, 0.1), mat('#c75000'), 0, 0.58, -0.5, badan);
      for (const s of [-1, 1]) jala(kotak(0.07, 0.42, 0.05), o, s * 0.15, 0.74, 0.245, badan);
    }

    // barang di tangan: tangan kanan dulu (sisi +x), lalu tangan kiri. Arah barang = arah lengan (sumbu -y)
    const bebas = [lengan[1], lengan[0]]; let nyala = () => {}, tanganSenter = null, tanganHT = null;
    if (punya.senter) {
      const p = tanganSenter = bebas.shift(); p.userData.x = -1.0;
      jala(new T.CylinderGeometry(0.05, 0.05, 0.2, 6), hitam, 0, -0.42, 0, p); jala(new T.CylinderGeometry(0.06, 0.09, 0.09, 8), mat('#ffd54f', { emissive: '#ffc107', emissiveIntensity: 0.7 }), 0, -0.55, 0, p);
      const sorot = new T.SpotLight('#ffe08a', 0, 13, 0.34, 0.35, 1); sorot.position.set(0, -0.55, 0); sorot.target.position.set(0, -4, 0); p.add(sorot, sorot.target);
      const kerucut = jala(new T.ConeGeometry(1.05, 3.1, 12, 1, true), mat('#ffe082', { emissive: '#ffca28', emissiveIntensity: 0.9, transparent: true, opacity: 0.26, depthWrite: false, side: T.DoubleSide }), 0, -2.13, 0, p);
      kerucut.castShadow = kerucut.receiveShadow = false; nyala = on => { sorot.intensity = on * 34; kerucut.visible = on > 0; }; nyala(0);
    }
    if (punya.ht && bebas.length) { const p = tanganHT = bebas.shift(); p.userData.x = -1.75; jala(kotak(0.14, 0.12, 0.26), hitam, 0, -0.42, 0.04, p); jala(kotak(0.03, 0.03, 0.22), hitam, 0.045, -0.42, 0.26, p); jala(kotak(0.08, 0.02, 0.08), mat('#66bb6a'), 0, -0.485, 0.08, p); }
    if (punya.sapu && bebas.length) {
      const p = bebas.shift(), s = new T.Group(); p.userData.x = -0.55; s.position.y = -0.38; s.rotation.x = 0.55; p.add(s);
      jala(new T.CylinderGeometry(0.025, 0.025, 1.25, 6), mat('#8d6e3f'), 0, 0.22, 0, s); jala(new T.CylinderGeometry(0.05, 0.19, 0.34, 7), mat('#d9b44a'), 0, -0.42, 0, s);
    }
    const label = papanNama(nama, '#' + new T.Color(warnaBaju).getHexString()); label.position.y = 2.06 + (punya.sanggul || punya.peci ? 0.1 : 0); g.add(label);
    g.userData = { badan, kepala, lengan, kaki, label, ekspresi, nyala, tanganSenter, tanganHT };
    return g;
  }

  /* ----- PANGGUNG ----- */
  const r = new T.WebGLRenderer({ canvas: kanvas, antialias: true });
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NoToneMapping;
  const layar = new T.Scene(), kamera = new T.PerspectiveCamera(38, 9 / 16, 0.1, 120);
  const langit = new T.HemisphereLight('#ffffff', '#ffffff', 1), surya = new T.DirectionalLight('#ffffff', 1);
  surya.castShadow = true; surya.shadow.mapSize.set(2048, 2048); surya.shadow.normalBias = 0.03; surya.shadow.bias = -0.0005;
  Object.assign(surya.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 34 }); layar.add(langit, surya);
  const BATU = { x: 1.95, z: -1.9 }; // batu besar tempat sembunyi
  let dunia = null, pemain = null, orang = [], jenis = '', d = null;

  function batu(g, x, z, s, i) { const b = jala(new T.DodecahedronGeometry(1, 0), mat(['#8d949c', '#7c838c', '#9aa1a8'][i % 3]), x, 0.5 * s, z, g); b.scale.set(0.95 * s, 0.82 * s, 0.8 * s); b.rotation.set(0.3 + i, i * 1.7, 0.2); return b; }
  function pagar(g, x0, x1, z) {
    const m = mat('#17181d'); for (let x = x0; x <= x1; x += 0.3) jala(kotak(0.2, 1.2, 0.06), m, x, 0.62, z, g);
    for (const y of [0.35, 0.9]) jala(kotak(x1 - x0 + 0.3, 0.09, 0.05), m, (x0 + x1) / 2, y, z - 0.05, g);
  }
  function pohon(g, x, z, s, k) { jala(new T.CylinderGeometry(0.13 * s, 0.18 * s, 1.1 * s, 6), mat('#6d4c33'), x, 0.55 * s, z, g); for (let i = 0; i < 3; i++) { const c = jala(new T.ConeGeometry((1.05 - i * 0.24) * s, 1.25 * s, 6), mat(k), x, (1.5 + i * 0.72) * s, z, g); c.rotation.y = i + x; } }
  function rumahBekas(g) {
    const h = new T.Group(); h.position.set(-1.1, 0, -7.4); h.rotation.y = 0.12; g.add(h);
    const kayu = mat('#5a3d2b'), tua = mat('#422c1f'), atap = mat('#6b3327'), gelap = mat('#08090c');
    jala(kotak(4.4, 2.2, 2.8), kayu, 0, 1.1, 0, h);
    for (let i = 0; i < 6; i++) jala(kotak(4.44, 0.04, 2.84), tua, 0, 0.3 + i * 0.36, 0, h);
    jala(kotak(0.9, 1.6, 0.1), gelap, -0.2, 0.8, 1.41, h);
    for (const x of [-1.5, 1.3]) { jala(kotak(0.86, 0.78, 0.08), gelap, x, 1.25, 1.42, h); const p = jala(kotak(1.1, 0.1, 0.08), tua, x, 1.25, 1.48, h); p.rotation.z = x > 0 ? 0.4 : -0.3; }
    const daun = jala(kotak(0.5, 1.5, 0.07), tua, 0.42, 0.74, 1.62, h); daun.rotation.set(0, 0.9, 0.08);
    // atap prisma per potong. Potongan ketiga jebol: lereng depannya hilang, tinggal kaso dan lubang hitam
    const prisma = (x, w, t) => { const s = new T.Shape(); t.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); const m = jala(new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }), atap, x, 2.2, 0, h); m.rotation.y = Math.PI / 2; return m; };
    const penuh = [[-1.75, 0], [0, 1.45], [1.75, 0]];
    prisma(-2.6, 1.3, penuh); prisma(-1.3, 1.1, penuh); prisma(1.25, 1.35, penuh);
    prisma(-0.2, 1.45, [[-0.25, 0], [-0.1, 1.36], [0, 1.45], [1.75, 0]]); prisma(-0.2, 1.45, [[-1.75, 0], [-1.45, 0.25], [-1.2, 0]]);
    jala(kotak(1.44, 0.95, 0.05), gelap, 0.52, 2.62, 0.3, h);
    for (const x of [0.05, 0.55, 1.0]) { const k = jala(kotak(0.07, x === 0.55 ? 1.1 : 2.1, 0.07), tua, x, x === 0.55 ? 2.62 : 2.92, x === 0.55 ? 1.28 : 0.86, h); k.rotation.x = -0.878; }
    const lepas = jala(kotak(0.9, 0.05, 0.5), atap, 1.5, 0.1, 2.1, h); lepas.rotation.set(0.1, 0.5, 0.12);
  }
  function bangunDunia(kat, malam) {
    if (dunia) kosongkan(dunia);
    const g = dunia = new T.Group(); layar.add(g);
    // rumput kotak-kotak: satu Plane, warna per kotak
    const n = 60, lantai = new T.PlaneGeometry(66, 66, n, n).toNonIndexed(), c = new Float32Array(lantai.attributes.position.count * 3), w = new T.Color();
    for (let i = 0; i < n * n; i++) { const x = i % n, y = Math.floor(i / n); w.set((x + y) % 2 ? '#7cc653' : '#5fae3f').offsetHSL(0, 0, (acak(i) - 0.5) * 0.025); for (let k = 0; k < 6; k++) w.toArray(c, (i * 6 + k) * 3); }
    lantai.setAttribute('color', new T.BufferAttribute(c, 3)); jala(lantai, mat('#ffffff', { vertexColors: true }), 0, 0, 0, g).rotation.x = -Math.PI / 2;
    rumahBekas(g); batu(g, BATU.x, BATU.z, 1, 0);
    [[2.75, -2.5, 0.5], [-2.9, -2.2, 0.55], [-2.4, -1.7, 0.3], [4.6, -5, 1.2], [-6, 3, 1], [3.6, 5.4, 0.8], [-3, 7, 0.9]].forEach(([x, z, s], i) => batu(g, x, z, s, i + 1));
    pagar(g, -6.2, 0.7, -3.9); pagar(g, 3, 8, -3.9); pagar(g, -7, 7, 10);
    const hijau = malam ? '#2c6b45' : '#3f9a4c'; [[-5, -7, 1.2], [3.4, -8.5, 1.35], [6, -7, 1], [-8, -11, 1.6], [8.5, -14, 1.5], [-5.5, 7.5, 1.2], [5, 8, 1.3], [8, 1, 1.1], [-8, 0, 1.2], [0.5, 13, 1.5]].forEach(p => pohon(g, ...p, hijau));
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + 0.2, b = jala(new T.ConeGeometry(5 + acak(i) * 4, 4 + acak(i + 3) * 4, 5), mat(malam ? '#1d3350' : '#69a86a'), Math.cos(a) * 31, 1, Math.sin(a) * 31, g); b.castShadow = false; }
    if (malam) {
      const s = new T.Shape(); s.absarc(0, 0, 1.5, 0.75, -0.75 + 6.2832, false); s.absarc(1.12, 0, 1.02, -1.5 + 6.2832 - 0.02, 1.5, true); // sabit dari dua busur lingkaran
      const bulan = jala(new T.ShapeGeometry(s, 14), mat('#ffd54f', { emissive: '#ffcf3f', emissiveIntensity: 1, fog: false, side: T.DoubleSide }), 3.1, 8.6, -30, g); bulan.rotation.z = 0.5; bulan.castShadow = false;
      const N = 260, bintang = new T.InstancedMesh(new T.OctahedronGeometry(0.1), mat('#ffffff', { emissive: '#fff6d8', emissiveIntensity: 1, fog: false }), N), m = new T.Matrix4();
      for (let i = 0; i < N; i++) { const a = acak(i) * 6.283, y = 5 + acak(i + 50) ** 1.6 * 24; m.makeScale(...Array(3).fill(0.6 + acak(i + 9) * 1.1)).setPosition(Math.cos(a) * 34, y, Math.sin(a) * 34); bintang.setMatrixAt(i, m); } g.add(bintang);
    } else for (let i = 0; i < 10; i++) {
      const a = -1.57 + (i - 1) * 0.63, aw = new T.Group(); aw.position.set(Math.cos(a) * 26 + (i ? 0 : 1.5), 8.2 + acak(i + 2) * 3, Math.sin(a) * 26); g.add(aw);
      [[0, 0, 1.5], [1.4, -0.15, 1.05], [-1.35, -0.2, 1.1]].forEach(([x, y, s]) => { const b = jala(new T.IcosahedronGeometry(s, 0), mat('#ffffff', { fog: false, emissive: '#ffffff', emissiveIntensity: 0.25 }), x, y, 0, aw); b.scale.y = 0.48; b.castShadow = false; });
    }
    if (kat === 'sawah') {
      const N = 420, p = new T.InstancedMesh(new T.ConeGeometry(0.09, 0.62, 4), mat('#ffffff'), N), m = new T.Matrix4();
      for (let i = 0; i < N; i++) { const kiri = i % 2, x = (kiri ? -2.6 : 2.9) + (kiri ? -1 : 1) * Math.floor(i / 2 % 14) * 0.32; m.makeTranslation(x, 0.3, 1.6 + Math.floor(i / 28) * 0.36); p.setMatrixAt(i, m); p.setColorAt(i, w.set(i % 3 ? '#c6d84a' : '#e3c04a')); } p.castShadow = true; g.add(p);
    }
    if (kat === 'pasar') for (const [x, z, wr] of [[-2.5, -1.2, '#e53935'], [3.4, 0.6, '#1e88e5'], [-3.6, 4, '#fb8c00']]) {
      jala(kotak(1.5, 0.7, 0.8), mat('#8a5a36'), x, 0.35, z, g); for (const s of [-0.7, 0.7]) jala(kotak(0.08, 2.1, 0.08), mat('#5a4030'), x + s, 1.05, z - 0.3, g);
      for (let i = 0; i < 5; i++) { const b = jala(kotak(0.34, 0.06, 1.2), mat(i % 2 ? '#ffffff' : wr), x - 0.68 + i * 0.34, 2.1, z, g); b.rotation.x = 0.24; }
      for (let i = 0; i < 9; i++) jala(new T.IcosahedronGeometry(0.11, 0), mat(['#e53935', '#ffb300', '#7cb342'][i % 3]), x - 0.5 + (i % 3) * 0.5, 0.79, z - 0.2 + Math.floor(i / 3) * 0.22, g);
    }
    if (kat === 'horor') { jala(new T.CylinderGeometry(0.55, 0.62, 0.7, 8), mat('#6d757d'), -2.3, 0.35, -2.9, g); jala(new T.CylinderGeometry(0.42, 0.42, 0.05, 8), mat('#05070a'), -2.3, 0.71, -2.9, g); }
  }

  const TEMPAT = [[[0, 0.3]], [[-0.55, 0.3], [0.55, 0]], [[0, 0.75], [-0.88, -0.3], [0.88, -0.3]], [[-0.55, 0.75], [0.55, 0.6], [-1.08, -0.65], [1.05, -0.7]]];
  const CARI = [[-0.15, 0.5], [1, 0.1], [-1.25, -0.2], [-1.5, -1.3]]; // posisi awal saat adegan sembunyi
  /* data = { kat, malam, gerak, tempat: 'batu' | 'pagar', orang: [{ nama, baju, aksesoris, ekspresi, skala }] }
     gerak = masuk, sembunyi, ngintip, senter, kaget, zoom, geser, putar. Orang pertama adalah pelaku gerakan */
  function atur(data) {
    d = data; const kunci = data.kat + (data.malam ? '|malam' : '|siang'); if (kunci !== jenis) { bangunDunia(data.kat, data.malam); jenis = kunci; }
    if (pemain) kosongkan(pemain); pemain = new T.Group(); layar.add(pemain);
    orang = data.orang.slice(0, 4).map((o, i, a) => {
      const ak = [...(o.aksesoris || [])], [x, z] = TEMPAT[a.length - 1][i]; if (!i && data.gerak === 'senter' && !ak.some(q => (q.jenis || q) === 'senter')) ak.unshift('senter');
      const g = createLowPolyCharacter(o.nama, o.baju, ak), s = o.skala || 1, u = g.userData; u.badan.scale.setScalar(s); u.label.position.y *= s; if (a.length === 4 && i > 1) u.label.position.y += 0.26;
      pemain.add(g); return { g, ...u, x, z, s, wajah: o.ekspresi || 'normal', labelY: u.label.position.y };
    });
    const [atas, bawah, kabut, dekat, jauh] = data.malam ? ['#070d26', '#24386e', '#1a2a55', 8, 34] : ['#2f9df0', '#d3f1ff', '#c4e8fb', 22, 62];
    const c = document.createElement('canvas'); c.width = 2; c.height = 256; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, atas); gr.addColorStop(0.6, bawah); gr.addColorStop(1, bawah); x.fillStyle = gr; x.fillRect(0, 0, 2, 256);
    layar.background?.dispose?.(); layar.background = new T.CanvasTexture(c); layar.background.colorSpace = T.SRGBColorSpace; layar.fog = new T.Fog(kabut, dekat, jauh);
    if (data.malam) { surya.color.set('#dfe7ff'); surya.intensity = 1.75; surya.position.set(5, 11, 7); langit.color.set('#b4c2ee'); langit.groundColor.set('#5a668f'); langit.intensity = 1.6; }
    else { surya.color.set('#fffaf0'); surya.intensity = 2.2; surya.position.set(-6, 11, 8); langit.color.set('#ffffff'); langit.groundColor.set('#d3e2cc'); langit.intensity = 1.9; }
  }

  /* t = detik di dalam scene (0 sampai 8), hidup = jam yang terus berjalan untuk napas */
  function gambar(t, hidup = t) {
    if (!d) return;
    const g = d.gerak, p = clamp(t / 8), n = Math.max(1, orang.length), A = orang[0], lain = orang.slice(1), pagarkah = d.tempat === 'pagar';
    orang.forEach((o, i) => {
      o.g.position.set(o.x, 0, o.z); o.g.rotation.y = -o.x * 0.2; o.badan.position.y = 0; o.badan.rotation.set(0, 0, 0); o.label.position.y = o.labelY;
      o.kepala.position.set(0, 1.36 + Math.sin(hidup * 2.4 + i * 1.7) * 0.012, 0); o.kepala.rotation.set(0, Math.sin(hidup * 0.8 + i * 2.2) * 0.16, Math.sin(hidup * 1.1 + i) * 0.02);
      o.kaki.forEach(k => k.position.y = 0.13); o.lengan.forEach((k, j) => { k.rotation.set(k.userData.x + Math.sin(hidup * 1.4 + i + j) * 0.04, 0, k.userData.x ? 0 : k.userData.z); });
      o.ekspresi(o.wajah); o.nyala(d.malam ? 1 : 0);
    });
    const jauh = [5.4, 6.4, 7.9, 8.5][n - 1];
    let kx = -0.3 + p * 0.6, ky = 1.7, kz = jauh - p * 0.4, tx = 0, ty = 1.12, tz = 0;
    const langkah = (o, k) => { const a = segitiga(k * 0.9), b = segitiga(k * 0.9 + 0.5); o.kaki[0].position.y = 0.13 + a * 0.15; o.kaki[1].position.y = 0.13 + b * 0.15; o.badan.position.y += segitiga(k * 1.8) * 0.05; o.badan.rotation.z = (a - 0.5) * 0.09; o.lengan.forEach((q, j) => { if (!q.userData.x) q.rotation.x = ((j ? b : a) - 0.5) * 1.3; }); };
    const turun = (o, k) => { o.badan.position.y -= k; o.label.position.y -= k; };
    const rute = (o, titik, k) => { // jalan menyusuri titik-titik, badan menghadap arah jalan
      const L = titik.slice(1).map((q, i) => Math.hypot(q[0] - titik[i][0], q[1] - titik[i][1])), total = L.reduce((a, b) => a + b, 0); let s = k * total, i = 0; while (i < L.length - 1 && s > L[i]) s -= L[i++];
      const a = titik[i], b = titik[i + 1], q = s / L[i]; o.g.position.set(lerp(a[0], b[0], q), 0, lerp(a[1], b[1], q)); if (k > 0 && k < 1) { o.g.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); langkah(o, k * total); }
    };
    const sembunyi = pagarkah ? [-0.45, -4.75] : [BATU.x, BATU.z - 1.05], belok = pagarkah ? [1.08, -4.2] : [0.72, -2.7];

    if (g === 'masuk' && A) { const k = clamp((p - 0.02) / 0.68), jarak = 2.1 + A.x + n * 0.12; A.g.position.x = A.x - (1 - k) * jarak; if (k < 1) { A.g.rotation.y = 1.25; langkah(A, k * jarak); } else A.g.rotation.y = lerp(1.25, -A.x * 0.2, halus(0.7, 0.78, p)); lain.forEach(o => o.kepala.rotation.y = lerp(-0.75, 0, halus(0.3, 0.75, p))); tx = -0.7 * (1 - halus(0, 0.7, p)); kz += 0.3; }
    if (g === 'sembunyi' && A) {
      const k = clamp((p - 0.06) / 0.5), sampai = halus(0.57, 0.66, p); rute(A, [CARI[0], belok, sembunyi], k); A.ekspresi('takut', halus(0, 0.08, p), A.wajah);
      if (k >= 1) A.g.rotation.y = lerp(pagarkah ? -1.57 : 1.57, 0, sampai);
      A.nyala(d.malam ? 1 - Math.round(sampai) : 0); turun(A, sampai * (pagarkah ? 0.3 : 0.2)); A.kepala.position.y -= sampai * 0.12;
      lain.forEach((o, i) => { const c = CARI[i + 1], q = clamp((p - 0.42) / 0.3); if (!i) rute(o, [c, pagarkah ? [0.75, -2] : [0.2, -0.8]], q); else { o.g.position.set(c[0], 0, c[1]); } if (q >= 1 || i) o.g.rotation.y = 0; o.kepala.rotation.y = Math.sin((p - 0.4) * 18 + i) * 0.7 * halus(0.4, 0.5, p); });
      const m = halus(0.1, 0.75, p); tx = lerp(0, pagarkah ? 0.1 : 1.25, m); tz = lerp(0, pagarkah ? -3 : -1.4, m); kx = tx * 0.9; kz = lerp(jauh + 0.4, pagarkah ? 3.2 : 4.6, m); ky = 1.95;
    }
    if (g === 'ngintip' && A) {
      const naik = Math.max(halus(0.12, 0.2, p) - halus(0.36, 0.42, p), halus(0.55, 0.63, p) - halus(0.84, 0.9, p)); // muncul 2x
      A.g.position.set(sembunyi[0], 0, sembunyi[1]); A.g.rotation.y = 0; turun(A, lerp(0.72, pagarkah ? 0.02 : -0.14, naik)); A.label.position.y += 0.05;
      A.kepala.rotation.y = naik * Math.sin((p - 0.12) * 20) * 0.4; A.ekspresi('takut', 1); A.nyala(0); if (A.tanganSenter) A.tanganSenter.rotation.x = 0;
      lain.forEach((o, i) => { const s = i % 2 ? 1 : -1, q = pagarkah ? 0.75 + i * 0.5 : 0.42 - i * 0.8; o.g.position.set(q, 0, pagarkah ? -2 + i * 0.5 : -0.9 + i * 0.3); o.g.rotation.y = -0.2; o.kepala.rotation.y = Math.sin(p * 13 + i * 2) * 0.75 * s; });
      tx = pagarkah ? 0 : 1.2; tz = sembunyi[1]; ty = 1.05; kx = tx * 0.8; kz = lerp(4.6, 3.5, p) - (pagarkah ? 1.9 : 0); ky = 1.85;
    }
    if (g === 'senter' && A) {
      const on = p > 0.1 && !(p > 0.14 && p < 0.165) ? 1 : 0, ayun = Math.sin((p - 0.1) * Math.PI * 5) * halus(0.1, 0.2, p) * 0.5; // berkedip sekali, lalu bergoyang kiri-kanan
      A.g.position.set(-0.75, 0, 0.4); A.g.rotation.y = 1.15 + ayun; A.kepala.rotation.y = -0.45; A.tanganSenter.rotation.set(-1.32 - Math.sin(p * 9) * 0.05, 0, 0); A.nyala(on);
      lain.forEach((o, i) => { if (!i) { o.g.position.set(BATU.x - 0.1, 0, BATU.z - 1); o.g.rotation.y = -0.45; const kena = halus(0.3, 0.42, p); turun(o, 0.35 - kena * 0.4); o.ekspresi('takut', kena, o.wajah); } else { o.g.position.set(-1.5 + i * 0.1, 0, -0.9 - i * 0.5); o.g.rotation.y = 0.6; } });
      tx = 0.4; ty = 1.0; tz = -0.4; kx = p * 0.3; kz = 8.3; ky = 1.9;
    }
    if (g === 'kaget' && A) {
      const k = halus(0.2, 0.25, p), q = clamp((p - 0.2) / 0.09), gemetar = k * (1 - halus(0.6, 1, p)); // lompat 0.3, alis takut, kepala mundur
      A.badan.position.y = Math.sin(q * Math.PI) * 0.3; A.label.position.y += Math.sin(q * Math.PI) * 0.3; A.g.position.z = A.z - k * 0.45; A.g.position.x += Math.sin(hidup * 40) * 0.012 * gemetar;
      A.ekspresi('takut', k, A.wajah === 'takut' ? 'normal' : A.wajah); A.kepala.position.z = -0.14 * k; A.kepala.rotation.set(-0.22 * k, 0, 0); A.nyala(d.malam && k < 0.5 ? 1 : 0); A.lengan.forEach((l, j) => { l.rotation.x = lerp(l.rotation.x, -2.4, k); l.rotation.z = (j ? 1 : -1) * lerp(0.28, 0.5, k); });
      lain.forEach(o => { o.kepala.rotation.y = lerp(o.kepala.rotation.y, -o.x * 0.7, k); }); const guncang = q > 0 && q < 1 ? 0.05 : 0; kz = jauh - k * 0.7; kx = Math.sin(hidup * 47) * guncang; tx = 0; ty = 1.2 + Math.sin(hidup * 53) * guncang;
    }
    if (g === 'zoom') { const k = halus(0, 0.95, p), s = A ? A.s : 1; kz = lerp(jauh + 1.6, (A ? A.z : 0) + 2.5, k); kx = lerp(0.9, A ? A.x + 0.2 : 0, k); ky = lerp(2.4, 1.45 * s, k); tx = lerp(0, A ? A.x : 0, k); tz = lerp(0, A ? A.z : 0, k); ty = lerp(1, 1.36 * s, k); if (A) { A.kepala.rotation.y *= 1 - k; if (A.tanganHT) A.tanganHT.rotation.x = lerp(-1.75, -1.1, k); if (A.tanganSenter) A.nyala(d.malam ? 1 - k : 0); } }
    if (g === 'geser') { const s = Math.sin(p * Math.PI * 2); kx = s * 2.6; tx = s * 0.9; }
    if (g === 'putar') { const w = p * Math.PI * 2; kx = Math.sin(w) * jauh; kz = 0.2 + Math.cos(w) * jauh; ky = 1.9 + (1 - Math.cos(w)) * 1.5; tz = 0.1; }
    kamera.position.set(kx, ky, kz); kamera.lookAt(tx, ty, tz); r.render(layar, kamera);
  }
  const info = () => ({ kamera: kamera.position.toArray(), tokoh: orang.map(o => ({ nama: o.g.name, posisi: o.g.position.toArray(), badanY: o.badan.position.y, kepala: o.kepala.position.toArray(), alis: o.kepala.children.slice(1, 3).map(a => [a.position.y, a.rotation.z]), kaki: o.kaki.map(k => k.position.y), arahSenter: o.g.rotation.y })) });
  return { atur, gambar, kamera, layar, createLowPolyCharacter, info, ukuran(w, h, dpr = 1) { r.setPixelRatio(dpr); r.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); }, buang() { if (dunia) kosongkan(dunia); if (pemain) kosongkan(pemain); r.dispose(); } };
}
