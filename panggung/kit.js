// Kit gambar kartun "Tapi Tunggu Dulu". Kanvas 1080 x 1920. Dokumentasinya ada di KIT.md.
(() => {
const W = 1080, H = 1920, cv = document.getElementById('c'), g = cv.getContext('2d');
const TINTA = '#1d1a2b', TAU = Math.PI * 2, RAD = Math.PI / 180;

/* ---------- waktu dan angka ---------- */
const jepit = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const campur = (a, b, p) => a + (b - a) * p;
const halus = p => { p = jepit(p); return p * p * (3 - 2 * p); };
const keluar = p => 1 - (1 - jepit(p)) ** 3;
const masuk = p => jepit(p) ** 3;
const pegas = p => { p = jepit(p); return p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2 ** (-9 * p) * Math.sin((p * 9 - .75) * TAU / 3); };
const maju = (t, a, b, e = halus) => e((t - a) / Math.max(1e-6, b - a));
const acak = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const goyang = (t, f = 1, amp = 1, fase = 0) => Math.sin(t * f * TAU + fase) * amp;

/* ---------- warna ---------- */
const urai = c => { if (c.length === 4) c = '#' + [...c.slice(1)].map(x => x + x).join(''); const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const warna = (a, b, p) => { const x = urai(a), y = urai(b); return '#' + x.map((v, i) => Math.round(campur(v, y[i], jepit(p))).toString(16).padStart(2, '0')).join(''); };
const gelap = (c, k = .22) => warna(c, '#1d1a4a', k), terang = (c, k = .35) => warna(c, '#ffffff', k);

/* ---------- dasar ---------- */
const di = (x, y, s, putar, fn) => { g.save(); g.translate(x, y); if (putar) g.rotate(putar * RAD); if (s !== 1) g.scale(s, s); fn(); g.restore(); };
const jalur = f => { g.beginPath(); f(g); };
// isi + sisi gelap di kanan-bawah + garis tinta
const bentuk = (c, f, o = {}) => {
  jalur(f); g.fillStyle = c; g.fill();
  if (o.bayang) { g.save(); jalur(f); g.clip(); g.translate(o.bayang[0], o.bayang[1]); g.fillStyle = gelap(c, o.kuat ?? .2); g.beginPath(); g.rect(-4000, -4000, 8000, 8000); f(g); g.fill('evenodd'); g.restore(); }
  if (o.garis !== 0) { jalur(f); g.strokeStyle = o.tinta || TINTA; g.lineWidth = o.garis || 9; g.lineJoin = g.lineCap = 'round'; g.stroke(); }
};
const elips = (x, y, rx, ry = rx) => q => q.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, TAU);
const kotak = (x, y, w, h, r = 0) => q => q.roundRect(x, y, w, h, r);
const poli = (...p) => q => { for (let i = 0; i < p.length; i += 2) i ? q.lineTo(p[i], p[i + 1]) : q.moveTo(p[i], p[i + 1]); q.closePath(); };
const garis = (c, tebal, ...p) => { g.strokeStyle = c; g.lineWidth = tebal; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.stroke(); };
const kamera = (o, fn) => { const { x = W / 2, y = H / 2, zoom = 1, putar = 0 } = o; g.save(); g.translate(W / 2, H / 2); g.rotate(putar * RAD); g.scale(zoom, zoom); g.translate(-x, -y); fn(); g.restore(); };
const guncang = (t, kuat = 14) => [Math.sin(t * 91) * kuat, Math.cos(t * 77) * kuat];

/* ---------- langit ---------- */
const LANGIT = { pagi: ['#58c4ee', '#ffe7b0'], siang: ['#29a6e8', '#b9e9f7'], sore: ['#f2683f', '#ffd27a'], malam: ['#161b52', '#5a4a9c'], angkasa: ['#090b22', '#1f1c52'], dalam: ['#0f6fa8', '#08234f'], krem: ['#ffd76a', '#ffe9b3'], mint: ['#37c2a2', '#a9ecd3'], merah: ['#d8322f', '#ff7a51'] };
const langit = (n, p = 0) => { let [a, b] = Array.isArray(n) ? [LANGIT[n[0]], LANGIT[n[1]]] : [LANGIT[n], LANGIT[n]]; if (!a || !b) throw Error('langit tidak dikenal: ' + n); const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, warna(a[0], b[0], p)); q.addColorStop(1, warna(a[1], b[1], p)); g.fillStyle = q; g.fillRect(-W, -H, W * 3, H * 3); };
const bintang = (alfa = 1, t = 0, geser = 0) => { if (alfa <= 0) return; g.save(); for (let i = 0; i < 90; i++) { const x = acak(i) * W, y = ((acak(i + 200) * H + geser) % H + H) % H, r = 2 + acak(i + 400) * 5; g.globalAlpha = alfa * (.55 + .45 * Math.sin(t * 3 + i)); g.fillStyle = i % 6 ? '#fff' : '#ffe28a'; if (i % 9) { jalur(elips(x, y, r)); g.fill(); } else { g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, q = k % 2 ? r * .7 : r * 3; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); } } g.restore(); };
const matahari = (x, y, r = 110, t = 0) => di(x, y, r / 110, t * 6, () => { for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * TAU / 12); bentuk('#ffc42e', poli(-20, -132, 20, -132, 0, -178), { garis: 7 }); g.restore(); } bentuk('#ffd84d', elips(0, 0, 110), { bayang: [-16, -16], kuat: .1 }); });
const awan = (x, y, s = 1, c = '#ffffff') => di(x, y, s, 0, () => bentuk(c, q => { q.moveTo(-150, 50); q.bezierCurveTo(-215, 50, -215, -30, -145, -32); q.bezierCurveTo(-140, -105, -45, -120, -20, -68); q.bezierCurveTo(20, -125, 115, -95, 105, -30); q.bezierCurveTo(180, -40, 190, 50, 130, 50); q.closePath(); }, { bayang: [-8, -22], kuat: .13, garis: 8 }));
const tanah = (y, c = '#7bc74d') => bentuk(c, q => { q.moveTo(-600, y); q.quadraticCurveTo(W / 2, y - 46, W + 600, y); q.lineTo(W + 600, H + 1400); q.lineTo(-600, H + 1400); q.closePath(); }, { garis: 10 });
const bukit = (y, c = '#58ab55', fase = 0) => bentuk(c, q => { q.moveTo(-600, H + 900); for (let x = -600; x <= W + 600; x += 40) q.lineTo(x, y - 60 * Math.sin(x / 210 + fase) - 34 * Math.sin(x / 97 + fase * 2)); q.lineTo(W + 600, H + 900); q.closePath(); }, { garis: 0 });
const rumput = (x, y, s = 1) => di(x, y, s, 0, () => { garis(TINTA, 7, -20, 0, -28, -30); garis(TINTA, 7, 0, 0, 0, -40); garis(TINTA, 7, 20, 0, 30, -28); });

/* ---------- bangunan dan alam ---------- */
const rumah = (x, y, s = 1, o = {}) => di(x, y, s, o.putar || 0, () => { const { dinding = '#fff0cf', atap = '#d8432f', pintu = '#2f7fb8' } = o;
  bentuk(gelap(atap, .3), kotak(120, -520, 56, 120, 6)); bentuk(dinding, kotak(-230, -330, 460, 330, 6), { bayang: [-60, 0], kuat: .14 });
  bentuk(atap, poli(-290, -320, -170, -500, 170, -500, 290, -320), { bayang: [-10, -34] });
  for (let i = 0; i < 6; i++) garis(gelap(atap, .35), 6, -205 + i * 82, -345, -185 + i * 70, -372);
  bentuk(pintu, q => { q.moveTo(-50, 0); q.lineTo(-50, -170); q.quadraticCurveTo(-50, -215, 0, -215); q.quadraticCurveTo(50, -215, 50, -170); q.lineTo(50, 0); q.closePath(); }); bentuk('#ffd84d', elips(28, -95, 9), { garis: 5 });
  for (const a of [-185, 95]) { bentuk('#9fe0f2', kotak(a, -230, 90, 100, 8)); garis(TINTA, 7, a + 45, -226, a + 45, -134); garis(TINTA, 7, a + 4, -180, a + 86, -180); } });
const gedung = (x, y, w = 360, lantai = 10, o = {}) => { const h = o.tinggiLantai || 110, T = lantai * h, c = o.warna || '#4b8fc9', kol = Math.max(2, Math.round(w / 95));
  bentuk(c, kotak(x - w / 2, y - T, w, T), { bayang: [-w * .22, 0] }); const lw = (w - 40) / kol; g.lineWidth = 6; g.strokeStyle = TINTA;
  for (let i = 0; i < lantai; i++) for (let j = 0; j < kol; j++) { const yy = y - T + i * h + h * .2; g.fillStyle = acak(i * 13 + j * 7 + w) < .3 ? '#ffe28a' : terang(c, .72); g.beginPath(); g.roundRect(x - w / 2 + 28 + j * lw, yy, lw - 16, h * .58, 6); g.fill(); g.stroke(); }
  bentuk(gelap(c, .25), kotak(x - w / 2 - 14, y - T - 26, w + 28, 32, 6)); };
const pohon = (x, y, s = 1, o = {}) => di(x, y, s, o.putar || 0, () => { if (o.jenis === 'kelapa') { bentuk('#b07b45', q => { q.moveTo(-22, 0); q.quadraticCurveTo(-4, -230, 44, -420); q.lineTo(74, -412); q.quadraticCurveTo(40, -220, 30, 0); q.closePath(); }, { bayang: [-10, 0] });
    for (const [a, l] of [[200, 210], [165, 190], [235, 180], [-15, 210], [20, 190], [-55, 180], [270, 150]]) { const r = a * RAD, ex = 58 + Math.cos(r) * l, ey = -420 + Math.sin(r) * l * .6 + 60; bentuk('#3fa34d', q => { q.moveTo(58, -420); q.quadraticCurveTo(58 + Math.cos(r) * l * .5, -500 + Math.sin(r) * l * .5, ex, ey); q.quadraticCurveTo(58 + Math.cos(r) * l * .5, -420 + Math.sin(r) * l * .5, 58, -420); }, { garis: 7 }); }
    bentuk('#8a5a2f', elips(40, -396, 22), { garis: 7 }); bentuk('#8a5a2f', elips(80, -392, 22), { garis: 7 }); }
  else { bentuk('#9c6638', poli(-24, 0, -17, -190, 17, -190, 26, 0), { bayang: [-10, 0] }); bentuk(o.warna || '#3fa34d', q => { q.moveTo(-60, -160); q.bezierCurveTo(-180, -170, -170, -310, -95, -320); q.bezierCurveTo(-90, -430, 80, -440, 95, -330); q.bezierCurveTo(180, -310, 175, -170, 65, -160); q.closePath(); }, { bayang: [-26, -30] }); } });

/* ---------- laut dan air ---------- */
const laut = (y, t = 0, c = '#1c9bc9') => { const om = (yy, a, f, w) => bentuk(w, q => { q.moveTo(-300, H + 900); for (let x = -300; x <= W + 300; x += 30) q.lineTo(x, yy + Math.sin(x / 88 + t * f) * a); q.lineTo(W + 300, H + 900); q.closePath(); }); om(y, 16, 2, terang(c, .18)); om(y + 110, 20, -1.6, c); om(y + 250, 22, 1.3, gelap(c, .18)); };
const air = (x, y, r, t = 0, o = {}) => di(x, y, 1, 0, () => { const c = o.warna || "#2bb0dd", n = 96, f = q => { for (let i = 0; i <= n; i++) { const a = i / n * TAU, rr = r * (1 + .055 * Math.sin(a * 3 + t * 2.3) + .035 * Math.sin(a * 5 - t * 3.1)); i ? q.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : q.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } q.closePath(); };
  bentuk(c, f, { bayang: [-r * .12, -r * .14], kuat: .22, garis: 10 }); if (o.isi) { g.save(); jalur(f); g.clip(); o.isi(); g.restore(); }
  g.globalAlpha = .75; garis('#ffffff', Math.max(6, r * .06), -r * .62, -r * .3, -r * .5, -r * .5, -r * .3, -r * .66); jalur(elips(-r * .12, -r * .74, r * .045)); g.fillStyle = '#fff'; g.fill(); g.globalAlpha = 1; });
const ikan = (x, y, s = 1, o = {}) => di(x, y, s, o.putar || 0, () => { if (o.balik) g.scale(-1, 1); const c = o.warna || '#ff9a3d'; bentuk(c, poli(-50, 0, -105, -42, -92, 0, -105, 42), { garis: 8 }); bentuk(c, q => { q.moveTo(-62, 0); q.quadraticCurveTo(0, -68, 78, 0); q.quadraticCurveTo(0, 68, -62, 0); }, { bayang: [0, -16] }); bentuk('#fff', elips(38, -10, 15), { garis: 6 }); jalur(elips(41, -10, 6)); g.fillStyle = TINTA; g.fill(); garis(TINTA, 6, 4, -26, -4, 0, 4, 24); });
const perahu = (x, y, s = 1, o = {}) => di(x, y, s, o.putar || 0, () => { garis(TINTA, 12, 0, -40, 0, -300); bentuk(o.layar || '#ffffff', q => { q.moveTo(14, -290); q.quadraticCurveTo(150, -180, 130, -70); q.lineTo(14, -70); q.closePath(); }, { bayang: [-24, 0], kuat: .12 }); bentuk('#d8432f', q => { q.moveTo(-14, -250); q.lineTo(-110, -70); q.lineTo(-14, -70); q.closePath(); }); bentuk(o.badan || '#9c6638', q => { q.moveTo(-190, -52); q.lineTo(190, -52); q.quadraticCurveTo(150, 46, 90, 46); q.lineTo(-90, 46); q.quadraticCurveTo(-150, 46, -190, -52); q.closePath(); }, { bayang: [0, -36] }); });

/* ---------- wajah ---------- */
const wajah = (muka, o = {}) => { // berpusat di 0,0, lebar kira-kira 150
  const { t = 0, lihat = [0, 0], bicara = false } = o, [lx, ly] = lihat, kedip = !['bahagia', 'tidur'].includes(muka) && (t * .37 % 1) > .965, E = 40;
  const mata = (r = 23, pr = 11) => { for (const s of [-1, 1]) { if (kedip) { garis(TINTA, 9, s * E - 18, 0, s * E + 18, 0); continue; } bentuk('#fff', elips(s * E, 0, r, r * 1.12), { garis: 7 }); jalur(elips(s * E + lx * (r - pr - 1), ly * (r - pr - 1), pr)); g.fillStyle = TINTA; g.fill(); jalur(elips(s * E + lx * (r - pr) - pr * .3, ly * (r - pr) - pr * .4, pr * .34)); g.fillStyle = '#fff'; g.fill(); } };
  const alis = (a, y = -42) => { for (const s of [-1, 1]) garis(TINTA, 11, s * (E - 22), y - a, s * (E + 24), y + a); };
  const mulut = f => bentuk('#7d1f2d', f, { garis: 8 }), lidah = (x, y, r) => { jalur(elips(x, y, r, r * .6)); g.fillStyle = '#ff7f86'; g.fill(); };
  const lengkung = (y, d, w = 34) => { g.strokeStyle = TINTA; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y + d, w, y); g.stroke(); };
  const pipi = () => { g.globalAlpha *= .5; for (const s of [-1, 1]) { jalur(elips(s * 72, 34, 17, 11)); g.fillStyle = '#ff6d6d'; g.fill(); } g.globalAlpha /= .5; };
  const ucap = bicara ? .35 + .65 * Math.abs(Math.sin(t * 13) * Math.sin(t * 5.3 + 1)) : 0;
  if (muka === 'senang') { mata(); alis(-3, -46); pipi(); if (bicara) mulut(q => { q.moveTo(-32, 36); q.lineTo(32, 36); q.quadraticCurveTo(28, 40 + 46 * ucap, 0, 40 + 46 * ucap); q.quadraticCurveTo(-28, 40 + 46 * ucap, -32, 36); }); else { mulut(q => { q.moveTo(-36, 34); q.lineTo(36, 34); q.quadraticCurveTo(30, 78, 0, 78); q.quadraticCurveTo(-30, 78, -36, 34); }); lidah(0, 68, 17); } }
  else if (muka === 'bahagia') { for (const s of [-1, 1]) { g.strokeStyle = TINTA; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(s * E - 20, 6); g.quadraticCurveTo(s * E, -24, s * E + 20, 6); g.stroke(); } pipi(); mulut(q => { q.moveTo(-38, 32); q.lineTo(38, 32); q.quadraticCurveTo(32, 82, 0, 82); q.quadraticCurveTo(-32, 82, -38, 32); }); lidah(0, 70, 18); }
  else if (muka === 'kaget') { mata(29, 8); alis(0, -58); mulut(elips(0, 58, 17, 23)); }
  else if (muka === 'panik') { mata(30, 6); alis(12, -56); mulut(q => { q.moveTo(-40, 74); q.quadraticCurveTo(-36, 34, 0, 34); q.quadraticCurveTo(36, 34, 40, 74); q.quadraticCurveTo(0, 60, -40, 74); }); bentuk('#7fd8f2', q => { q.moveTo(96, -52); q.quadraticCurveTo(116, -18, 96, -12); q.quadraticCurveTo(76, -18, 96, -52); }, { garis: 6 }); }
  else if (muka === 'kesal') { mata(21, 10); g.save(); for (const s of [-1, 1]) garis(TINTA, 13, s * (E - 26), -14, s * (E + 26), -32); g.restore(); lengkung(58, -18, 28); }
  else if (muka === 'sedih') { mata(24, 12); alis(12, -46); lengkung(64, -24, 28); bentuk('#7fd8f2', q => { q.moveTo(-52, 30); q.quadraticCurveTo(-36, 58, -52, 64); q.quadraticCurveTo(-68, 58, -52, 30); }, { garis: 5 }); }
  else if (muka === 'tahan') { mata(24, 8); alis(8, -48); for (const s of [-1, 1]) bentuk('#ff9f8f', elips(s * 66, 44, 28, 24), { garis: 7 }); lengkung(50, -8, 15); }
  else if (muka === 'tidur') { for (const s of [-1, 1]) { g.strokeStyle = TINTA; g.lineWidth = 9; g.beginPath(); g.moveTo(s * E - 20, 0); g.quadraticCurveTo(s * E, 18, s * E + 20, 0); g.stroke(); } mulut(elips(0, 52, 10, 8 + 5 * Math.sin(t * 3))); }
  else if (muka === 'mikir') { mata(); alis(6, -48); garis(TINTA, 9, -16, 56, 22, 50); }
  else if (muka === 'datar') { mata(22, 10); if (bicara) mulut(elips(0, 54, 20, 5 + 16 * ucap)); else garis(TINTA, 9, -24, 54, 24, 54); }
  else throw Error('muka tidak dikenal: ' + muka);
};

/* ---------- orang ---------- */
// sudut derajat: 0 lurus ke bawah, + ke kanan layar, - ke kiri layar. [lengan/paha, siku/lutut]
const POSE = {
  berdiri: { aki: [-16, -8], aka: [16, 8], kki: [-5, -2], kka: [5, 2] }, lompat: { aki: [-140, -165], aka: [140, 165], kki: [-35, 40], kka: [38, -30] },
  melayang: { aki: [-98, -70], aka: [102, 128], kki: [-24, 12], kka: [30, 4] }, terbang: { aki: [-28, -48], aka: [128, 174], kki: [-6, -4], kka: [14, -28] },
  panik: { aki: [-128, -178], aka: [128, 178], kki: [-32, -6], kka: [36, 10] }, tunjuk: { aki: [-20, -10], aka: [98, 92], kki: [-8, -3], kka: [8, 3] },
  tunjukKamu: { aki: [-46, 34], aka: [62, 36], kki: [-10, -4], kka: [10, 4] }, lambai: { aki: [-16, -8], aka: [130, 166], kki: [-6, -2], kka: [6, 2] },
  stop: { aki: [-24, 24], aka: [84, 150], kki: [-12, -5], kka: [12, 5] }, mikir: { aki: [-20, 60], aka: [30, 170], kki: [-6, -2], kka: [8, 2] },
  bahu: { aki: [-44, -118], aka: [44, 118], kki: [-7, -3], kka: [7, 3] }, pinggang: { aki: [-52, 42], aka: [52, -42], kki: [-14, -6], kka: [14, 6] },
  duduk: { aki: [-20, 20], aka: [20, -20], kki: [-70, -4], kka: [70, 4] }, sorak: { aki: [-155, -172], aka: [155, 172], kki: [-10, -4], kka: [10, 4] },
  tahanNapas: { aki: [-46, 46], aka: [46, -46], kki: [-20, 14], kka: [22, -10] },
};
const pose = (p, t) => { const amb = n => { if (n === 'jalan' || n === 'lari') { const f = n === 'lari' ? 2.4 : 1.4, A = n === 'lari' ? 48 : 28, s = Math.sin(t * f * TAU); return { aki: [-s * A - 6, -s * A + (n === 'lari' ? 70 : 20)], aka: [s * A + 6, s * A + (n === 'lari' ? 70 : 20)], kki: [s * A, s * A - 24 * (1 - s)], kka: [-s * A, -s * A - 24 * (1 + s)] }; } if (!POSE[n]) throw Error('pose tidak dikenal: ' + n); return POSE[n]; };
  if (typeof p === 'object' && !Array.isArray(p)) return p; if (!Array.isArray(p)) return amb(p); const [a, b, k] = [amb(p[0]), amb(p[1]), p[2]], o = {}; for (const n of ['aki', 'aka', 'kki', 'kka']) o[n] = a[n].map((v, i) => campur(v, b[n][i], k)); return o; };
const orang = (x, y, s = 1, o = {}) => { const { baju = '#ffc42e', celana = '#2f6fb0', kulit = '#c98a5b', rambut = '#2a2130', gaya = 'jabrik', sepatu = '#e4572e', muka = 'senang', putar = 0, t = 0, lihat, bicara, jubah, kepala = 0, balik } = o, P = pose(o.pose || 'berdiri', t);
  g.save(); g.translate(x, y); g.scale(s * (balik ? -1 : 1), s); g.translate(0, -250); g.rotate(putar * RAD); g.translate(0, 250);
  const anggota = (px, py, [a, b], l1, l2, tebal, c1, c2, ujung) => { const x1 = px + Math.sin(a * RAD) * l1, y1 = py + Math.cos(a * RAD) * l1, x2 = x1 + Math.sin(b * RAD) * l2, y2 = y1 + Math.cos(b * RAD) * l2; garis(TINTA, tebal + 16, px, py, x1, y1, x2, y2); if (ujung === 'kaki') { di(x2, y2, 1, -b * .8, () => { if (px < 0) g.scale(-1, 1); bentuk(sepatu, q => { q.moveTo(-26, -10); q.quadraticCurveTo(-32, 30, -14, 30); q.lineTo(38, 30); q.quadraticCurveTo(60, 28, 40, 6); q.quadraticCurveTo(30, -2, 24, -10); q.closePath(); }, { garis: 8 }); }); garis(c1, tebal, px, py, x1, y1, campur(x1, x2, .86), campur(y1, y2, .86)); }
    else { bentuk(kulit, elips(x2, y2, 25), { garis: 8 }); garis(c2, tebal - 4, x1, y1, x2, y2); garis(c1, tebal, px, py, x1, y1, campur(x1, x2, .28), campur(y1, y2, .28)); } return [x2, y2]; };
  if (jubah) bentuk(jubah.warna || '#d8322f', q => { const w = goyang(t, 1.6, 22), z = goyang(t, 1.6, 22, 1); q.moveTo(-48, -306); q.lineTo(48, -306); q.quadraticCurveTo(110 + w, -160, 130 + z, 20 + w); q.quadraticCurveTo(70, -8 + z, 30, 32 + w); q.quadraticCurveTo(-20, 0 - z, -60, 34 - w); q.quadraticCurveTo(-90, 4, -130 + z, 16 - w); q.quadraticCurveTo(-110 + w, -160, -48, -306); }, { bayang: [-30, 0] });
  if (jubah && jubah.kotak) { g.save(); g.globalAlpha = .5; for (let i = 0; i < 4; i++) garis('#fff', 8, -80 - i * 6, -230 + i * 60, 80 + i * 6, -230 + i * 60); g.restore(); }
  anggota(-30, -150, P.kki, 66, 64, 42, celana, celana, 'kaki'); anggota(30, -150, P.kka, 66, 64, 42, celana, celana, 'kaki');
  anggota(-58, -288, P.aki, 70, 68, 34, baju, kulit, 'tangan');
  bentuk(baju, q => { q.moveTo(-56, -312); q.quadraticCurveTo(0, -326, 56, -312); q.quadraticCurveTo(80, -300, 74, -236); q.lineTo(66, -138); q.quadraticCurveTo(0, -124, -66, -138); q.lineTo(-74, -236); q.quadraticCurveTo(-80, -300, -56, -312); q.closePath(); }, { bayang: [-22, 0] });
  if (o.motif !== false) { g.save(); jalur(q => q.rect(-68, -262, 136, 40)); g.clip(); garis('#ffffff', 26, -90, -240, 90, -240); g.restore(); }
  bentuk(celana, q => { q.moveTo(-67, -160); q.quadraticCurveTo(0, -146, 67, -160); q.lineTo(60, -118); q.quadraticCurveTo(0, -104, -60, -118); q.closePath(); });
  const tang = anggota(58, -288, P.aka, 70, 68, 34, baju, kulit, 'tangan');
  g.save(); g.translate(0, -312); g.rotate(kepala * RAD); g.translate(0, -98);
  if (gaya === 'bob') bentuk(rambut, kotak(-116, -100, 232, 190, 80)); if (gaya === 'kuncir') { const w = goyang(t, 1.2, 8); bentuk(rambut, elips(-124, -20 + w, 38, 54)); bentuk(rambut, elips(124, -20 - w, 38, 54)); }
  for (const e of [-1, 1]) bentuk(kulit, elips(e * 102, 12, 20, 24), { garis: 8 });
  if (gaya === 'jilbab') { bentuk(rambut, q => { q.moveTo(-124, 10); q.bezierCurveTo(-130, -140, 130, -140, 124, 10); q.bezierCurveTo(126, 90, 100, 130, 60, 150); q.lineTo(-60, 150); q.bezierCurveTo(-100, 130, -126, 90, -124, 10); }, { bayang: [-24, -10] }); bentuk(kulit, elips(0, 14, 90, 82), { garis: 8 }); }
  else bentuk(kulit, q => { q.moveTo(-102, 0); q.bezierCurveTo(-104, -122, 104, -122, 102, 0); q.bezierCurveTo(102, 74, 56, 98, 0, 98); q.bezierCurveTo(-56, 98, -102, 74, -102, 0); }, { bayang: [-20, -14], kuat: .13 });
  if (gaya === 'jabrik') bentuk(rambut, q => { q.moveTo(-108, -8); q.quadraticCurveTo(-138, -74, -96, -92); q.lineTo(-104, -134); q.lineTo(-54, -114); q.lineTo(-38, -160); q.lineTo(2, -120); q.lineTo(42, -156); q.lineTo(54, -112); q.lineTo(108, -124); q.lineTo(98, -82); q.quadraticCurveTo(134, -62, 108, -6); q.quadraticCurveTo(92, -34, 86, -52); q.lineTo(56, -34); q.lineTo(34, -62); q.lineTo(2, -36); q.lineTo(-28, -62); q.lineTo(-56, -34); q.lineTo(-82, -56); q.quadraticCurveTo(-92, -34, -108, -8); q.closePath(); });
  if (gaya === 'pendek' || gaya === 'kuncir') bentuk(rambut, q => { q.moveTo(-108, -4); q.bezierCurveTo(-124, -146, 124, -146, 108, -4); q.quadraticCurveTo(84, -62, 10, -58); q.quadraticCurveTo(-70, -54, -108, -4); q.closePath(); });
  if (gaya === 'bob') bentuk(rambut, q => { q.moveTo(-110, 20); q.bezierCurveTo(-128, -146, 128, -146, 110, 20); q.quadraticCurveTo(92, -50, 60, -44); q.lineTo(-70, -44); q.quadraticCurveTo(-94, -40, -110, 20); q.closePath(); });
  g.translate(0, 14); wajah(muka, { t, lihat, bicara }); g.restore();
  if (o.pegang) di(tang[0], tang[1], 1, 0, o.pegang); g.restore(); };

/* ---------- kucing ---------- */
const kucing = (x, y, s = 1, o = {}) => di(x, y, s, o.putar || 0, () => { const { t = 0, muka = 'kesal', bulu = '#f39a3d' } = o, m = o.melayang ? 1 : 0, gl = gelap(bulu, .28); if (o.balik) g.scale(-1, 1); const ek = goyang(t, .8, 26);
  g.strokeStyle = TINTA; g.lineCap = 'round'; for (const [w, c] of [[44, TINTA], [28, bulu]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-120, 20); g.bezierCurveTo(-210, 30, -210, -70 + ek, -160 + ek * .5, -140); g.stroke(); }
  const kaki = [[-80, -14 - 20 * m], [-34, 8 * m], [44, -4 * m], [92, 18 * m]]; for (const [kx, a] of kaki) { const r = a * RAD, ex = kx + Math.sin(r) * 80, ey = 40 + Math.cos(r) * 72; garis(TINTA, 46, kx, 40, ex, ey); garis(bulu, 30, kx, 40, ex, ey); jalur(elips(ex, ey, 15)); g.fillStyle = '#fff'; g.fill(); }
  bentuk(bulu, elips(-10, 10, 132, 78), { bayang: [-8, -28] }); for (const a of [-70, -28, 14]) garis(gl, 14, a, -62, a + 6, -26);
  g.save(); g.translate(112, -62); for (const e of [-1, 1]) bentuk(bulu, poli(e * 78, -42, e * 66, -118, e * 20, -76)); bentuk(bulu, elips(0, -10, 94, 78), { bayang: [-14, -18] }); garis(gl, 12, -16, -82, -12, -56); garis(gl, 12, 12, -84, 12, -56); jalur(elips(0, 26, 44, 28)); g.fillStyle = '#fff3df'; g.fill();
  const M = [-34, 34]; if (muka === 'kesal') { for (const e of M) { bentuk('#fff6c9', elips(e, -14, 22, 22), { garis: 7 }); jalur(elips(e + 4, -8, 7, 11)); g.fillStyle = TINTA; g.fill(); g.save(); jalur(elips(e, -14, 29, 29)); g.clip(); g.fillStyle = bulu; g.beginPath(); e < 0 ? poli(e - 30, -44, e + 30, -44, e + 30, -6, e - 30, -24)(g) : poli(e - 30, -44, e + 30, -44, e + 30, -24, e - 30, -6)(g); g.fill(); g.restore(); garis(TINTA, 10, e - 24, e < 0 ? -26 : -10, e + 24, e < 0 ? -10 : -26); } garis(TINTA, 8, -16, 42, 0, 34, 16, 42); }
  else if (muka === 'kaget') { for (const e of M) { bentuk('#fff6c9', elips(e, -14, 27), { garis: 7 }); jalur(elips(e, -14, 7)); g.fillStyle = TINTA; g.fill(); } bentuk('#7d1f2d', elips(0, 42, 11, 14), { garis: 6 }); }
  else { for (const e of M) { g.strokeStyle = TINTA; g.lineWidth = 9; g.beginPath(); g.moveTo(e - 18, -10); g.quadraticCurveTo(e, -32, e + 18, -10); g.stroke(); } g.lineWidth = 8; g.beginPath(); g.moveTo(-18, 32); g.quadraticCurveTo(-9, 46, 0, 32); g.quadraticCurveTo(9, 46, 18, 32); g.stroke(); }
  bentuk('#ff8f9a', poli(-11, 12, 11, 12, 0, 25), { garis: 6 }); for (const e of [-1, 1]) for (const d of [-8, 8]) garis(TINTA, 5, e * 56, 22 + d * .4, e * 112, 16 + d * 1.8); g.restore(); });

/* ---------- benda ---------- */
const BENDA = {
  sandal() { bentuk('#ffffff', q => { q.moveTo(-88, 0); q.bezierCurveTo(-100, -50, -30, -46, 0, -34); q.bezierCurveTo(50, -62, 104, -40, 100, 2); q.bezierCurveTo(98, 46, 40, 52, 4, 32); q.bezierCurveTo(-36, 46, -90, 44, -88, 0); q.closePath(); }, { bayang: [0, -14], kuat: .2 }); g.strokeStyle = TINTA; g.lineCap = 'round'; for (const [w, c] of [[26, TINTA], [13, '#2f7fd8']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(2, -34); g.quadraticCurveTo(46, -26, 70, 0); g.quadraticCurveTo(44, 24, 4, 32); g.stroke(); } },
  kopi() { g.strokeStyle = TINTA; for (const [w, c] of [[34, TINTA], [17, '#e4572e']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(66, 2, 34, -1.3, 1.5); g.stroke(); } bentuk('#e4572e', q => { q.moveTo(-68, -62); q.lineTo(68, -62); q.lineTo(58, 56); q.quadraticCurveTo(0, 82, -58, 56); q.closePath(); }, { bayang: [-26, 0] }); bentuk('#5a3420', elips(0, -62, 68, 18), { garis: 8 }); },
  bantal() { bentuk('#fff', q => { q.moveTo(-110, -60); q.quadraticCurveTo(0, -40, 110, -60); q.quadraticCurveTo(92, 0, 110, 60); q.quadraticCurveTo(0, 42, -110, 60); q.quadraticCurveTo(-92, 0, -110, -60); }, { bayang: [-10, -22], kuat: .14 }); garis('#59b7dd', 10, -50, -46, -50, 46); garis('#59b7dd', 10, 0, -44, 0, 44); garis('#59b7dd', 10, 50, -46, 50, 46); },
  hp() { bentuk('#2b2940', kotak(-52, -98, 104, 196, 18)); bentuk('#7fe0f2', kotak(-40, -80, 80, 150, 6), { garis: 5 }); },
  buku() { bentuk('#fff', kotak(-74, -52, 156, 116, 6)); bentuk('#37a37a', kotak(-84, -64, 156, 116, 8), { bayang: [-22, 0] }); garis('#fff', 11, -46, -26, 34, -26); garis('#fff', 11, -46, 0, 10, 0); },
  bola() { bentuk('#fff', elips(0, 0, 66), { bayang: [-14, -14], kuat: .16 }); bentuk(TINTA, q => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.57; q.lineTo(Math.cos(a) * 24, Math.sin(a) * 24); } q.closePath(); }, { garis: 2 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.57; garis(TINTA, 7, Math.cos(a) * 24, Math.sin(a) * 24, Math.cos(a) * 62, Math.sin(a) * 62); } },
  kursi() { garis(TINTA, 26, -54, 0, -62, 110); garis(TINTA, 26, 54, 0, 62, 110); garis('#c07f43', 11, -54, 0, -62, 110); garis('#c07f43', 11, 54, 0, 62, 110); bentuk('#c07f43', kotak(-66, -150, 132, 116, 14)); bentuk('#d99a58', kotak(-80, -28, 160, 40, 12)); },
  jam() { garis(TINTA, 18, -40, 60, -56, 88); garis(TINTA, 18, 40, 60, 56, 88); bentuk('#ffc42e', elips(-46, -66, 30)); bentuk('#ffc42e', elips(46, -66, 30)); bentuk('#d8322f', elips(0, 0, 80), { bayang: [-14, -14] }); bentuk('#fff', elips(0, 0, 58), { garis: 7 }); garis(TINTA, 10, 0, 0, 0, -36); garis(TINTA, 10, 0, 0, 26, 12); },
  ember() { bentuk('#2f8fd0', poli(-76, -70, 76, -70, 56, 76, -56, 76), { bayang: [-28, 0] }); bentuk('#7fd8f2', elips(0, -70, 76, 18), { garis: 8 }); },
  ayam() { bentuk('#fff', q => { q.moveTo(-96, -20); q.quadraticCurveTo(-128, -80, -84, -84); q.quadraticCurveTo(-60, -40, 0, -44); q.quadraticCurveTo(24, -120, 64, -116); q.quadraticCurveTo(102, -110, 88, -50); q.quadraticCurveTo(84, 66, -10, 66); q.quadraticCurveTo(-84, 60, -96, -20); }, { bayang: [-8, -26], kuat: .14 }); bentuk('#d8322f', q => { q.moveTo(44, -112); q.quadraticCurveTo(38, -146, 58, -136); q.quadraticCurveTo(66, -160, 80, -134); q.quadraticCurveTo(98, -140, 88, -106); q.closePath(); }); bentuk('#ffc42e', poli(92, -86, 130, -72, 90, -62)); jalur(elips(68, -84, 8)); g.fillStyle = TINTA; g.fill(); garis(TINTA, 9, -44, -2, -10, 20, 24, -2); garis('#e48a2a', 12, -16, 70, -16, 108); garis('#e48a2a', 12, 18, 70, 18, 108); },
  koper() { g.strokeStyle = TINTA; g.lineWidth = 16; g.beginPath(); g.roundRect(-34, -88, 68, 40, 14); g.stroke(); bentuk('#9c6638', kotak(-92, -60, 184, 128, 16), { bayang: [-24, -14] }); garis(TINTA, 12, -46, -56, -46, 64); garis(TINTA, 12, 46, -56, 46, 64); bentuk('#ffd84d', kotak(-15, -14, 30, 26, 5), { garis: 6 }); },
  mobil() { bentuk('#e4572e', q => { q.moveTo(-190, 20); q.quadraticCurveTo(-190, -44, -128, -48); q.quadraticCurveTo(-90, -122, -20, -122); q.quadraticCurveTo(60, -122, 92, -48); q.quadraticCurveTo(186, -40, 188, 20); q.quadraticCurveTo(188, 44, 160, 44); q.lineTo(-166, 44); q.quadraticCurveTo(-190, 44, -190, 20); }, { bayang: [0, -40] }); bentuk('#bfeaf7', poli(-98, -52, -70, -100, -22, -100, -22, -52), { garis: 7 }); bentuk('#bfeaf7', poli(0, -52, 0, -100, 34, -96, 64, -52), { garis: 7 }); for (const a of [-104, 104]) { bentuk('#2b2940', elips(a, 44, 42)); bentuk('#d6d8e2', elips(a, 44, 18), { garis: 6 }); } },
  hati() { bentuk('#ff4f6d', q => { q.moveTo(0, 62); q.bezierCurveTo(-120, -20, -66, -96, 0, -40); q.bezierCurveTo(66, -96, 120, -20, 0, 62); }, { bayang: [-12, -12] }); },
};
const benda = (n, x, y, s = 1, o = {}) => { if (!BENDA[n]) throw Error('benda tidak dikenal: ' + n); di(x, y, s, o.putar || 0, BENDA[n]); };

/* ---------- planet ---------- */
const bumi = (x, y, r, o = {}) => di(x, y, r / 300, 0, () => { const f = elips(0, 0, 300), { t = 0, putar = 0 } = o; if (o.udara !== 0) { g.globalAlpha = .28 * (o.udara ?? 1); jalur(elips(0, 0, 340)); g.fillStyle = '#7fe0ff'; g.fill(); g.globalAlpha = 1; } bentuk('#2a9bd6', f, { garis: 1 }); g.save(); jalur(f); g.clip(); g.save(); g.rotate(putar * RAD);
  for (const [a, b, c, d, e] of [[-150, -130, 120, 78, 20], [-90, -40, 54, 74, 10], [110, 60, 96, 120, -20], [150, -140, 84, 52, 30], [-130, 160, 90, 60, -30], [10, 230, 120, 44, 0]]) { g.save(); g.translate(a, b); g.rotate(e * RAD); bentuk('#6cc04a', q => { q.moveTo(-c, 0); q.bezierCurveTo(-c, -d * 1.2, -c * .1, -d * .7, c * .2, -d); q.bezierCurveTo(c * .9, -d * 1.1, c * 1.1, d * .2, c * .5, d * .6); q.bezierCurveTo(c * .1, d * 1.2, -c * .9, d, -c, 0); }, { garis: 8 }); g.restore(); } g.restore();
  g.fillStyle = 'rgba(16,20,80,.24)'; g.beginPath(); g.rect(-400, -400, 800, 800); g.ellipse(-56, -56, 312, 312, 0, 0, TAU); g.fill('evenodd'); g.restore(); jalur(f); g.strokeStyle = TINTA; g.lineWidth = 14; g.stroke(); if (o.muka) di(0, o.mukaY || 0, 1.7, 0, () => wajah(o.muka, { t, lihat: o.lihat, bicara: o.bicara })); });
const lengan = (c, tebal, x1, y1, x2, y2, x3, y3) => { for (const [w, q] of [[tebal + 18, TINTA], [tebal, c]]) { g.strokeStyle = q; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(x2, y2, x3, y3); g.stroke(); } bentuk('#fff', elips(x3, y3, tebal * .85), { garis: 9 }); };
const bulan = (x, y, r, o = {}) => di(x, y, r / 150, o.putar || 0, () => { bentuk('#e8e3d2', elips(0, 0, 150), { bayang: [-26, -26], kuat: .16, garis: 11 }); for (const [a, b, c] of [[-78, -74, 26], [84, 62, 30], [70, -92, 17], [-92, 58, 18], [10, 108, 20]]) bentuk('#cfc8b2', elips(a, b, c, c * .85), { garis: 6 }); if (o.muka) wajah(o.muka, { t: o.t || 0, lihat: o.lihat, bicara: o.bicara }); });

/* ---------- teks dan tanda ---------- */
const judul = (teks, x, y, ukuran = 150, o = {}) => { const { warna: c = '#fff', tepi = TINTA, putar = 0, p = 1, rata = 'center', font = 'Lilita One' } = o; if (p <= 0) return; di(x, y, campur(.3, 1, p), putar, () => { g.font = `${ukuran}px "${font}"`; g.textAlign = rata; g.textBaseline = 'middle'; g.lineJoin = 'round'; let sc = 1; const w = g.measureText(teks).width; if (w > 960) sc = 960 / w; g.scale(sc, sc); g.strokeStyle = tepi; g.lineWidth = ukuran * .24; g.strokeText(teks, 0, 0); g.fillStyle = c; g.fillText(teks, 0, 0); }); };
const label = (teks, x, y, o = {}) => { const { ukuran = 54, warna: c = TINTA, latar = '#fff', putar = 0, p = 1 } = o; if (p <= 0) return; di(x, y, campur(.3, 1, p), putar, () => { g.font = `800 ${ukuran}px "Baloo 2"`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(teks).width + ukuran * 1.1, h = ukuran * 1.5; bentuk(latar, kotak(-w / 2, -h / 2, w, h, h * .3)); g.fillStyle = c; g.fillText(teks, 0, ukuran * .1); }); };
const balon = (teks, x, y, o = {}) => { const { ukuran = 64, latar = '#fff', warna: c = TINTA, ekor = 'kiri', p = 1, putar = 0 } = o; if (p <= 0) return; di(x, y, p, putar, () => { g.font = `800 ${ukuran}px "Baloo 2"`; const w = Math.max(...teks.split('\n').map(q => g.measureText(q).width)) + ukuran * 1.4, n = teks.split('\n').length, h = ukuran * (1.05 * n + .8), e = ekor === 'kiri' ? -1 : 1; bentuk(latar, q => { q.moveTo(e * w * .12, h / 2 - 8); q.lineTo(e * w * .38, h / 2 + 62); q.lineTo(e * w * .34, h / 2 - 8); q.closePath(); }); bentuk(latar, kotak(-w / 2, -h / 2, w, h, 44)); g.fillStyle = latar; jalur(poli(e * w * .13, h / 2 - 14, e * w * .33, h / 2 - 14, e * w * .33, h / 2 + 2, e * w * .14, h / 2 + 2)); g.fill(); g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; teks.split('\n').forEach((q, i) => g.fillText(q, 0, (i - (n - 1) / 2) * ukuran * 1.05 + ukuran * .1)); }); };
const panah = (x1, y1, x2, y2, c = '#fff', tebal = 22) => { const a = Math.atan2(y2 - y1, x2 - x1), u = tebal * 2.4, tip = [x2 - Math.cos(a - .55) * u, y2 - Math.sin(a - .55) * u, x2, y2, x2 - Math.cos(a + .55) * u, y2 - Math.sin(a + .55) * u]; for (const [w, q] of [[tebal + 18, TINTA], [tebal, c]]) { garis(q, w, x1, y1, x2, y2); garis(q, w, ...tip); } };
const ukur = (x, y1, y2, teks, c = '#fff') => { panah(x, (y1 + y2) / 2, x, y1, c, 16); panah(x, (y1 + y2) / 2, x, y2, c, 16); if (teks) label(teks, x, (y1 + y2) / 2, { ukuran: 48 }); };
const garisCepat = (t, arah = 90, n = 16, c = '#ffffff') => { g.save(); g.translate(W / 2, H / 2); g.rotate((arah - 90) * RAD); g.globalAlpha = .75; for (let i = 0; i < n; i++) { const x = (acak(i) - .5) * 1700, l = 160 + acak(i + 50) * 260, y = ((t * (2200 + acak(i + 90) * 1400) + acak(i + 20) * 3000) % 3000) - 1500; garis(c, 6 + acak(i + 70) * 9, x, y, x, y + l); } g.restore(); };
const sinar = (x, y, t, a = '#ffd23d', b = '#ffb21e') => { g.fillStyle = a; g.fillRect(-W, -H, W * 3, H * 3); g.fillStyle = b; for (let i = 0; i < 14; i++) { const r = i / 14 * TAU + t * .35; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(r) * 2600, y + Math.sin(r) * 2600); g.lineTo(x + Math.cos(r + TAU / 28) * 2600, y + Math.sin(r + TAU / 28) * 2600); g.fill(); } };
const ledak = (x, y, p, c = '#fff', r = 200) => { if (p <= 0 || p >= 1) return; g.save(); g.globalAlpha = 1 - p; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, u = r * keluar(p); garis(TINTA, 24 * (1 - p) + 8, x + Math.cos(a) * u * .6, y + Math.sin(a) * u * .6, x + Math.cos(a) * u, y + Math.sin(a) * u); garis(c, 16 * (1 - p) + 2, x + Math.cos(a) * u * .6, y + Math.sin(a) * u * .6, x + Math.cos(a) * u, y + Math.sin(a) * u); } g.restore(); };
// ciri khas channel: dipakai tepat di kalimat "tapi tunggu dulu"
const tungguDulu = (t, tokoh = {}) => { const p = pegas(t / .55), q = pegas((t - .22) / .55); sinar(W / 2, 1050, t); const [sx, sy] = t < .3 ? guncang(t, 18 * (1 - t / .3)) : [0, 0]; g.save(); g.translate(sx, sy); orang(430, 1480, 1.75 * campur(.8, 1, p), { t, muka: 'datar', pose: ['berdiri', 'stop', jepit(p, 0, 1.1)], ...tokoh });
  di(845, 905, campur(.4, 1.5, p), 6, () => { const j = q0 => { for (const [a, b, l] of [[-54, -40, 78], [-18, -58, 98], [20, -58, 96], [56, -42, 78]]) q0.roundRect(a - 17, b - l, 34, l + 40, 17); }; for (const f of [q0 => { j(q0); }]) { g.strokeStyle = TINTA; g.lineWidth = 20; jalur(f); g.stroke(); g.fillStyle = tokoh.kulit || '#c98a5b'; g.fill(); } bentuk(tokoh.kulit || '#c98a5b', q0 => { q0.moveTo(-74, -50); q0.lineTo(74, -50); q0.quadraticCurveTo(82, 74, 0, 82); q0.quadraticCurveTo(-74, 80, -112, 10); q0.quadraticCurveTo(-140, -34, -112, -44); q0.quadraticCurveTo(-92, -46, -74, -14); q0.closePath(); }, { garis: 10 }); g.fillStyle = tokoh.kulit || '#c98a5b'; g.fillRect(-66, -64, 132, 34); });
  judul('TAPI', 380, 300, 220, { p, putar: -5 }); judul('TUNGGU DULU!', W / 2, 510, 190, { p: q, putar: -5, warna: '#ffffff', tepi: '#d8322f' }); g.restore(); };

/* ---------- gambar jadi (gaya anime) ---------- */
const gbr = {}, ambil = n => { if (!gbr[n]) throw Error('gambar belum dimuat lewat aset([...]): ' + n); return gbr[n]; };
// (x, y) = pojok kiri atas pada skala 1, seperti letaknya di gambar asli. Putaran dan skala berporos di tengah gambar.
const foto = (n, x, y, o = {}) => { const m = ambil(n), w = o.w || m.width, h = w * m.height / m.width; g.save(); g.globalAlpha *= o.alfa ?? 1; g.translate(x + w / 2, y + h / 2); if (o.putar) g.rotate(o.putar * RAD); if (o.skala) g.scale(o.skala, o.skala); if (o.cermin) g.scale(-1, 1); g.drawImage(m, -w / 2, -h / 2, w, h); g.restore(); };
// gambar yang bergoyang: geser(v) memberi geseran mendatar untuk baris v (0 atas, 1 bawah)
const kibas = (n, x, y, geser, pita = 5) => { const m = ambil(n), h = m.height, w = m.width; for (let i = 0; i < h; i += pita) { const t = Math.min(pita, h - i); g.drawImage(m, 0, i, w, t, x + geser(i / h), y + i, w, t + .8); } };

window.k = { gbr, foto, kibas, W, H, g, TINTA, jepit, campur, halus, keluar, masuk, pegas, maju, acak, goyang, warna, gelap, terang, di, bentuk, elips, kotak, poli, garis, kamera, guncang, langit, bintang, matahari, awan, tanah, bukit, rumput, rumah, gedung, pohon, laut, air, ikan, perahu, wajah, orang, kucing, benda, bumi, lengan, bulan, judul, label, balon, panah, ukur, garisCepat, sinar, ledak, tungguDulu };
})();
