// Contoh kode animasi. Setiap hari Claude menulis berkas seperti ini untuk topik baru.
const { W, H, g, TINTA, jepit, campur, halus, keluar, masuk, pegas, maju, acak, goyang } = k;
const anak = { baju: '#ffc42e', celana: '#2f6fb0', gaya: 'jabrik' };
const kampung = (t, naik = 0) => { k.langit('pagi'); k.matahari(860, 330 + naik * .1, 95, t); k.awan(230 + t * 14, 420 + naik * .2, .9); k.awan(760 + t * 9, 610 + naik * .25, .65); k.bukit(1190 + naik * .5, '#9ad06a', 1); };

adegan([
  { kalimat: [0], musik: 'riang', bunyi: [['klik', a => a.saat('mati') + .1], ['turun', a => a.saat('mati') + .15]],
    gambar(a) { const t = a.t, m = a.saat('mati') + .1, off = maju(t, m, m + .12), lepas = maju(t, m + .25, a.d + .4, masuk);
      const [gx, gy] = t > m && t < m + .35 ? k.guncang(t, 16) : [0, 0];
      k.kamera({ x: 540 + gx, y: 960 + gy, zoom: campur(1.08, 1, keluar(t / 1.2)) }, () => { kampung(t);
        k.rumah(250, 1300, 1.02); k.pohon(985, 1290, 1); k.tanah(1300); k.rumput(90, 1400); k.rumput(960, 1420);
        k.kucing(860, 1330 - lepas * 60, .72, { t, muka: off > .5 ? 'kaget' : 'santai', balik: true, melayang: off > .5 });
        k.orang(590, 1400 - lepas * 70, 1.15, { ...anak, t, muka: off > .5 ? 'kaget' : 'senang', pose: ['berdiri', 'melayang', lepas], lihat: [.2, off > .5 ? -.9 : -.6] });
        // saklar raksasa
        const p = pegas((t - .05) / .7); k.di(540, 480, p, goyang(t, .5, 1.2), () => { k.bentuk('#f4f1ea', k.kotak(-330, -230, 660, 430, 46), { bayang: [-18, -22], kuat: .13, garis: 12 });
          k.judul('GRAVITASI', 0, -140, 104, { warna: '#fff' }); k.bentuk(k.warna('#4bbf5a', '#d8322f', off), k.kotak(-170, -48, 340, 170, 85), { garis: 12 });
          k.bentuk('#fff', k.elips(campur(82, -82, off), 37, 68), { bayang: [-12, -12], kuat: .14, garis: 11 }); g.font = '62px "Lilita One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(off > .5 ? 'OFF' : 'ON', off > .5 ? 78 : -78, 41); });
      }); } },

  { kalimat: [1], masuk: 'geser', bunyi: [['pop', a => a.saat('sandalmu')], ['pop', a => a.saat('kopimu')], ['gelembung', a => a.saat('kopimu') + .3], ['pop', a => a.saat('kucingmu')], ['tuing', a => a.saat('kesal')]],
    gambar(a) { const t = a.t, ks = a.saat('kesal'), z = pegas((t - ks) / .5);
      k.kamera({ x: campur(540, 610, z), y: campur(960, 905, z), zoom: campur(1, 2.05, z), putar: campur(0, -4, z) }, () => {
        g.fillStyle = '#ffd98a'; g.fillRect(-900, -900, 3000, 3600); for (let i = 0; i < 9; i++) { g.fillStyle = '#ffcf70'; g.fillRect(-60 + i * 140, -900, 70, 3000); }
        k.bentuk('#fff', k.kotak(600, 250, 360, 400, 14)); k.bentuk('#7fd0ee', k.kotak(624, 274, 312, 352, 6), { garis: 7 }); k.awan(770 + t * 6, 470, .5); k.garis(TINTA, 12, 780, 274, 780, 626); k.garis(TINTA, 12, 624, 450, 936, 450);
        k.bentuk('#c98a4a', k.kotak(-300, 1290, 1700, 1200)); for (let i = 0; i < 5; i++) k.garis('#a96d34', 8, -100, 1370 + i * 90, 1200, 1370 + i * 90);
        k.bentuk('#e4572e', k.elips(520, 1390, 420, 62), { garis: 9 }); k.bentuk('#fff0cf', k.elips(520, 1384, 320, 42), { garis: 6 });
        const up = (kata, y, tinggi) => { const s = a.saat(kata), q = keluar((t - s) / 1.4); return y - q * tinggi - Math.max(0, t - s) * 22; };
        const y1 = up('sandalmu', 1330, 640); k.benda('sandal', 230, y1, 1.35, { putar: Math.max(0, t - a.saat('sandalmu')) * 42 }); k.benda('sandal', 390, y1 + 90 + goyang(t, .5, 14), 1.2, { putar: -Math.max(0, t - a.saat('sandalmu')) * 34 });
        const y2 = up('kopimu', 1290, 660), dt = Math.max(0, t - a.saat('kopimu')); k.benda('kopi', 800, y2, 1.4, { putar: dt * 26 }); for (let i = 0; i < 4; i++) { const q = maju(dt, .25 + i * .12, 1.1 + i * .12, keluar); if (q > 0) k.air(800 + (i - 1.5) * 74, y2 - 100 - q * (120 + i * 34), 30 * q + 6 - i * 3, t + i, { warna: '#8a5430' }); }
        const y3 = up('kucingmu', 1350, 440); k.kucing(540, y3, 1.5, { t, muka: t > ks - .1 ? 'kesal' : 'kaget', putar: goyang(t, .35, 9) * keluar(t - a.saat('kucingmu')), melayang: t > a.saat('kucingmu') });
      }); } },

  { kalimat: [2], masuk: 'geser', bunyi: [['tuing', a => a.saat('lompat')], ['wus', a => a.saat('langsung')]],
    gambar(a) { const t = a.t, j = a.saat('lompat'), q = maju(t, j, a.d, u => jepit(u) ** 1.5), y = 1400 - q * 1450, siap = maju(t, j - .3, j);
      k.kamera({ x: 540, y: 960 - maju(t, j + .25, a.d, halus) * 1050, zoom: 1.02 }, () => { k.langit('pagi'); k.matahari(200, -120, 110, t); k.awan(820, 180, 1); k.awan(220, 420, .8); k.awan(700, -420, 1.1); k.awan(140, -640, .9); k.bukit(1190, '#9ad06a', 2);
        k.rumah(330, 1310, 1.25, { atap: '#2f8f83', pintu: '#e4572e' }); k.pohon(60, 1300, .9); k.tanah(1310); k.rumput(500, 1430);
        if (t > j) k.ledak(770, 1400, (t - j) / .5, '#fff', 210);
        for (let i = 1; i < 5; i++) if (t > j + .15) { g.globalAlpha = .2 - i * .04; k.garis('#fff', 60 - i * 8, 770, y + 30 + i * 60, 770, Math.min(1400, y + 190 + i * 90)); g.globalAlpha = 1; }
        k.orang(770, y, 1.2, { ...anak, t, muka: t > j ? 'bahagia' : 'senang', pose: t < j ? ['berdiri', 'pinggang', siap] : ['pinggang', 'lompat', keluar((t - j) / .2)], lihat: [-.2, -.9] }); });
    } },

  { kalimat: [3], bunyi: [['angin', 0], ['ding', a => a.saat('pahlawan')]],
    gambar(a) { const t = a.t; k.langit(['pagi', 'siang'], 1); for (let i = 0; i < 7; i++) { const y = ((i * 420 + t * 1500) % 2900) - 400; k.awan(120 + acak(i) * 860, y, .6 + acak(i + 9) * .7); } k.garisCepat(t, 78, 18);
      k.orang(500 + goyang(t, .8, 22), 1300 + goyang(t, 1.3, 18), 1.75, { ...anak, t, muka: 'bahagia', pose: 'terbang', putar: 16 + goyang(t, .9, 3), jubah: { warna: '#d8322f', kotak: true } });
      const p = pegas((t - a.saat('pahlawan')) / .5); if (p > .5) k.panah(800, 1130, 610, 1085, '#ffd23d', 18); k.label('jubahnya sarung', 775, 1185, { ukuran: 60, latar: '#ffd23d', putar: -4, p }); } },

  { kalimat: [4], musik: 'diam', bunyi: [['gores', 0], ['jatuh', a => a.saat('tapi')], ['jatuh', a => a.saat('tunggu')]], gambar(a) { k.tungguDulu(a.t, anak); } },

  { kalimat: [5], musik: 'misterius', masuk: 'naik', bunyi: [['angin', .1], ['turun', a => a.saat('turun')]],
    gambar(a) { const t = a.t, q = t / a.d; k.langit('siang'); k.kamera({ zoom: campur(1, .92, q) }, () => {
        const s = campur(.5, .26, keluar(q)); k.di(540, 1300, 1, 0, () => { k.bentuk('#7bc74d', k.elips(0, 60, 1700 * s, 420 * s), { garis: 10 }); k.rumah(-60 * s * 4, 30, s); k.pohon(330 * s, 60, s); k.pohon(-560 * s, 70, s * .9); });
        k.awan(130 - t * 10, 1010, .75); k.awan(960 + t * 12, 860, .85); });
      k.orang(540 + goyang(t, .6, 14), 1010 - q * 60, 1.45, { ...anak, t, muka: t > a.saat('nggak') ? 'panik' : 'datar', pose: t > a.saat('nggak') ? { aki: [-120 + goyang(t, 3, 24), -170], aka: [120 - goyang(t, 3, 24), 170], kki: [-30 + goyang(t, 2.4, 26), 0], kka: [30 + goyang(t, 2.4, 26), 0] } : 'melayang', lihat: [0, 1], putar: goyang(t, .5, 7) }); } },

  { kalimat: [6], masuk: 'geser', bunyi: [['wus', .1], ['wus', a => a.saat('gedung')], ['ding', a => a.saat('puluh')]],
    gambar(a) { const t = a.t, q = maju(t, 0, a.saat('puluh') + .35, u => halus(u) ** .8), L = 40, th = 118, cam = campur(1350, -L * th + 760, q);
      k.langit(['siang', 'malam'], q * .25); k.awan(880, 1500 - cam * .1 - 500, .9); k.awan(150, 700 + q * 500, .8); k.awan(980, 300 + q * 700, .7); k.awan(560, -100 + q * 900, .6);
      k.di(0, 960 - cam, 1, 0, () => { k.gedung(310, 1500, 470, L, { tinggiLantai: th, warna: '#4b8fc9' }); k.tanah(1500, '#7bc74d'); });
      const n = Math.min(40, Math.max(1, Math.round(q * 42))); k.orang(800 + goyang(t, .5, 12), 1190 + goyang(t, .7, 14), 1.25, { ...anak, t, muka: 'panik', pose: 'panik', putar: goyang(t, .45, 12), lihat: [-.6, .7] });
      k.label('lantai ' + n, 780, 390, { ukuran: 84, latar: n >= 40 ? '#ffd23d' : '#fff', p: 1 + .15 * (n >= 40 ? 1 - pegas((t - a.saat('puluh') - .3) / .5) : 0) }); } },

  { kalimat: [7], masuk: 'naik', bunyi: [['angin', 0], ['angin', a => a.saat('langit'), .6]],
    gambar(a) { const t = a.t, q = maju(t, a.saat('langit') - .2, a.saat('hitam') + .5); k.langit(['siang', 'angkasa'], q); k.bintang(q, t, 0);
      for (let i = 0; i < 6; i++) { const y = 1750 - ((t * 420 + i * 390) % 2300); g.globalAlpha = 1 - q * .85; k.awan(110 + acak(i + 3) * 860, y, .55 + acak(i) * .5); g.globalAlpha = 1; }
      for (let i = 0; i < 9; i++) { const y = 1900 - ((t * 900 + acak(i) * 2300) % 2300), x = 80 + acak(i + 30) * 920; g.globalAlpha = .8 * (1 - q); k.garis('#fff', 10, x, y, x + 16, y - 70, x - 10, y - 150, x + 8, y - 220); g.globalAlpha = 1; }
      k.bumi(540, 2560, 1050, { t, udara: 1 - q });
      k.orang(540 + goyang(t, .4, 16), 1250 + goyang(t, .5, 16), 1.7, { ...anak, t, muka: 'tahan', pose: 'tahanNapas', putar: goyang(t, .35, 8), lihat: [goyang(t, .5, .8), -.3], kulit: k.warna('#c98a5b', '#9aa3d8', q * .55) });
      k.label('udara', 230, 420, { p: pegas(t / .5) * (1 - maju(t, a.saat('pergi') + .3, a.saat('pergi') + .8)), ukuran: 70, latar: '#dff6ff' }); } },

  { kalimat: [8], masuk: 'geser', bunyi: [['gelembung', .1], ['wus', a => a.saat('lepas')], ['gelembung', a => a.saat('gumpalan')]],
    gambar(a) { const t = a.t, q = maju(t, a.saat('lepas'), a.saat('raksasa') + .3), b = pegas((t - a.saat('lepas') - .25) / 1.1); k.langit(['sore', 'malam'], q * .45); k.bintang(q * .6, t);
      k.bukit(1300, '#7f9f6f', .6); if (q < 1) k.di(0, q * 620, 1, 0, () => k.laut(1190, t));
      k.bentuk('#f1d48b', r => { r.moveTo(-200, 1290 + q * 30); r.quadraticCurveTo(300, 1230, 700, 1400 + q * 60); r.quadraticCurveTo(900, 1500 + q * 40, 1300, 1530 + q * 40); r.lineTo(1300, 2400); r.lineTo(-200, 2400); r.closePath(); }, { garis: 10 });
      k.pohon(150, 1330, 1.05, { jenis: 'kelapa' }); if (q > .4) { k.garis(k.gelap('#f1d48b', .3), 9, 720, 1490, 800, 1520, 880, 1510); k.benda('ember', 480, 1420, .8, { putar: 0 }); }
      const y = 760 - q * 40 + goyang(t, .35, 18); if (b > 0) { k.air(620, y, 330 * b, t, { isi() { k.ikan(-120 + goyang(t, .3, 60), 60, .95, { putar: goyang(t, .8, 10) }); k.ikan(110 + goyang(t, .25, 50, 2), 150, .7, { warna: '#ff5f7e', balik: true }); k.ikan(70, -60 + goyang(t, .4, 20), .55, { warna: '#ffd23d', putar: 8 }); } });
        k.air(180, 640 + goyang(t, .5, 20, 1), 86 * b, t + 2); k.air(960, 1130 + goyang(t, .45, 18, 3), 70 * b, t + 5); k.air(300, 1010 + goyang(t, .6, 14, 4), 48 * b, t + 7); k.air(890, 330, 54 * b, t + 9); k.perahu(640, y - 330 * b + 22, .72 * b, { putar: goyang(t, .5, 7) }); } } },

  { kalimat: [9], masuk: 'lingkaran', bunyi: [['ding', .1], ['wus', a => a.saat('lurus')]],
    gambar(a) { const t = a.t, L = a.saat('lurus'), q = maju(t, L, a.d + .3, masuk); k.langit('angkasa'); k.bintang(1, t, t * 12);
      g.save(); g.setLineDash([26, 30]); g.globalAlpha = .5 * (1 - q); g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(330, 1130, 610, -2.2, .5); g.stroke(); g.restore();
      k.bumi(330, 1130, 300, { t, putar: t * 8, muka: q > .02 ? 'sedih' : 'senang', lihat: [.8, -.8] });
      const x = 735 + q * 900, y = 600 - q * 420; if (q > .01) for (let i = 1; i < 5; i++) { g.globalAlpha = .5 - i * .1; k.garis('#fff', 14, x - 130 - i * 60, y + 75 + i * 28, x - 175 - i * 60, y + 95 + i * 28); g.globalAlpha = 1; }
      k.lengan('#e8e3d2', 26, x + 120, y + 40, x + 210, y + 40, x + 200, y + 130); k.benda('koper', x + 200, y + 215, .95, { putar: goyang(t, 1, 8) }); const l = t < L ? goyang(t, 2.4, 45) : 0; k.lengan('#e8e3d2', 26, x - 110, y - 60, x - 190, y - 90, x - 200 + l, y - 200); k.bulan(x, y, 165, { t, muka: t < L ? 'senang' : 'datar', lihat: [t < L ? -.8 : .8, t < L ? .5 : -.4] });
      k.balon('Aku pamit, ya!', 420, 330, { ekor: 'kanan', p: pegas((t - a.saat('pamit') + .1) / .45) * (1 - maju(t, L - .1, L + .15)) }); } },

  { kalimat: [10], musik: 'santai', masuk: 'geser', bunyi: [['jatuh', a => a.saat('badanmu') + .1], ['pop', a => a.saat('santai')]],
    gambar(a) { const t = a.t, b = a.saat('badanmu') + .05, q = pegas((t - b) / .5), s = maju(t, a.saat('santai') - .05, a.saat('santai') + .3); k.langit('mint'); k.awan(200 + t * 10, 420, .8); k.awan(850, 640, .65); k.bukit(1180, '#69b98f', 2); k.tanah(1310, '#7bc74d');
      const [gx, gy] = t > b && t < b + .3 ? k.guncang(t, 14) : [0, 0]; k.di(gx, gy, 1, 0, () => { k.benda('kursi', 230, 1290, 1.25);
        k.orang(570, 1400 + (1 - s) * jepit(q) * 26, 1.7 - (1 - s) * jepit(q) * .08, { ...anak, t, muka: s > .5 ? 'bahagia' : q > .1 ? 'kesal' : 'datar', pose: ['berdiri', 'pinggang', s], kepala: (1 - s) * q * 14 });
        if (s < .95) { const y = campur(-300, 455, jepit(q, 0, 1.04)); g.globalAlpha = 1 - s; k.di(572, y - s * 260, 1, 3, () => { k.garis(TINTA, 24, -50, -150, 0, -196, 50, -150); k.bentuk('#59607a', r => { r.moveTo(-130, -140); r.lineTo(130, -140); r.lineTo(190, 110); r.lineTo(-190, 110); r.closePath(); }, { bayang: [-34, -10], garis: 12 }); k.judul('BERAT', 0, 0, 100); }); g.globalAlpha = 1; } }); } },

  { kalimat: [11], bunyi: [['ding', a => a.saat('meluk')], ['pop', a => a.saat('meluk') + .25]],
    gambar(a) { const t = a.t, m = a.saat('meluk'), q = pegas((t - m) / .6), z = keluar(t / .8); k.langit(['mint', 'krem'], 0); k.bintang(.35, t);
      k.kamera({ zoom: campur(1.25, 1, z), y: campur(820, 960, z) }, () => { k.bumi(540, 1290, 430, { t, putar: goyang(t, .2, 6), muka: 'bahagia', mukaY: -95, udara: .8 });
        k.orang(540, 905 + q * 18, 1.15, { ...anak, t, muka: q > .4 ? 'bahagia' : 'kaget', pose: ['berdiri', 'pinggang', q] });
        const r = goyang(t, .8, 6) * q; k.lengan('#6cc04a', 54, 150, 1120, campur(-40, 90, q), campur(1000, 690, q), campur(40, 455, q), campur(840, 760 + r, q)); k.lengan('#6cc04a', 54, 930, 1120, campur(1120, 990, q), campur(1000, 690, q), campur(1040, 625, q), campur(840, 760 + r, q)); });
      for (let i = 0; i < 6; i++) { const u = (t - m) * .5 - i * .13; if (u > 0) { g.globalAlpha = 1 - jepit(u); k.benda('hati', 180 + acak(i) * 720, 800 - u * 560, .5 + acak(i + 5) * .5, { putar: goyang(t, .7, 14, i) }); g.globalAlpha = 1; } } } },

  { kalimat: [12], masuk: 'lingkaran', bunyi: [['pop', a => a.saat('mau')], ['pop', a => a.saat('nggak')], ['ding', a => a.saat('tulis')]],
    gambar(a) { const t = a.t, u = a.saat('tulis'), q = pegas((t - u) / .5); k.sinar(540, 1100, t * .6, '#37c2a2', '#2fb092'); k.kucing(campur(1300, -300, t / (a.d + 1)), 740 + goyang(t, .4, 40), .8, { t, muka: 'kesal', melayang: true, putar: t * -28 });
      k.orang(540, 1420, 1.62, { ...anak, t, muka: 'senang', bicara: t < u + 1.4, pose: ['bahu', 'tunjukKamu', q], kepala: goyang(t, .5, 4) });
      k.balon('MAU!', 225, 500, { ukuran: 104, latar: '#ffd23d', p: pegas((t - a.saat('mau')) / .45), putar: -6 + goyang(t, .6, 2) }); k.balon('NGGAK!', 835, 545, { ukuran: 84, latar: '#fff', ekor: 'kanan', p: pegas((t - a.saat('nggak')) / .45), putar: 5 + goyang(t, .6, 2, 2) });
      k.label('tulis di komentar', 540, 270, { ukuran: 84, latar: '#d8322f', warna: '#fff', p: q }); } },
]);
