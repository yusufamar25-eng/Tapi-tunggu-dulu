// Memutar adegan sesuai waktu tiap kata, menggambar takarir, dan mencatat efek suara.
(() => {
const { g, W, H, TINTA, pegas, keluar, halus, jepit } = k;
const bersih = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
let D, S = [], TK = [];
window.adegan = daftar => { S = daftar; };
let A = []; window.aset = daftar => { A = daftar; }; // gambar di folder yang sama dengan adegan.js

window.siapkan = async data => {
  D = data; S = []; A = [];
  await Promise.all([document.fonts.load('800 90px "Baloo 2"'), document.fonts.load('90px "Lilita One"')]);
  await new Promise((ok, gagal) => { let e0; const h = e => { e0 = e.message; }; addEventListener('error', h); const s = document.createElement('script'); s.src = '/kerja/adegan.js?' + Math.random(); s.onload = () => { removeEventListener('error', h); e0 ? gagal(Error(e0)) : ok(); }; s.onerror = () => gagal(Error('adegan.js tidak bisa dimuat')); document.body.append(s); });
  await Promise.all(A.map(async n => { const m = new Image(); m.src = '/kerja/' + n; try { await m.decode(); } catch { throw Error('gambar tidak bisa dimuat: ' + n); } k.gbr[n.replace(/\.\w+$/, '')] = m; }));
  if (!Array.isArray(S) || !S.length) throw Error('adegan.js harus memanggil adegan([...]) dengan minimal satu adegan');
  const n = D.kalimat.length, pakai = S.flatMap(s => s.kalimat || []);
  if (pakai.join() !== [...Array(n).keys()].join()) throw Error(`kalimat harus terpakai berurutan 0..${n - 1}, tanpa lewat atau dobel. Sekarang: [${pakai}]`);
  S.forEach((s, i) => { if (typeof s.gambar !== 'function') throw Error(`adegan ${i} tidak punya fungsi gambar(a)`); s.kata = D.kata.filter(w => s.kalimat.includes(w.k)); s.mulai = i ? Math.max(0, s.kata[0].s - .12) : 0; });
  S.forEach((s, i) => { s.selesai = i + 1 < S.length ? S[i + 1].mulai : D.durasi; });
  // takarir: potong per frasa pendek
  TK = []; let b = []; const tutup = () => { if (b.length) TK.push(b); b = []; };
  D.kata.forEach((w, i) => { const pj = b.reduce((a, q) => a + q.w.length + 1, 0) + w.w.length; if (b.length && (pj > 17 || b.length === 4 || b[0].k !== w.k)) tutup(); b.push(w); if (/[.,!?:;]["”]?$/.test(w.w)) tutup(); }); tutup();
  const bunyi = [], musik = [];
  S.forEach((s, i) => { const a = info(s, s.mulai); for (const [nama, kapan = 0, kuat = 1] of s.bunyi || []) bunyi.push({ nama, t: s.mulai + (typeof kapan === 'function' ? kapan(a) : kapan), kuat }); if (s.musik) musik.push({ t: s.mulai, nama: s.musik }); });
  return { adegan: S.map(s => ({ mulai: s.mulai, selesai: s.selesai, kalimat: s.kalimat })), bunyi, musik };
};
const info = (s, T) => { const d = s.selesai - s.mulai, t = T - s.mulai; return { T, t, d, p: jepit(t / d), saat(teks, ke = 0) { const c = bersih(teks), q = s.kata.filter(w => bersih(w.w).startsWith(c)); if (!q[ke]) throw Error(`a.saat('${teks}'${ke ? ', ' + ke : ''}): kata itu tidak ada di kalimat ${s.kalimat.join(',')}. Kata yang ada: ${s.kata.map(w => w.w).join(' ')}`); return q[ke].s - s.mulai; }, sudah(teks, lama = .4, e = halus) { return e((t - this.saat(teks)) / lama); } }; };

const lukis = (s, T) => { g.save(); g.globalAlpha = 1; s.gambar(info(s, T)); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; };
const lapis_ = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; });
const salin = (i, s, T) => { lukis(s, T); lapis_[i].getContext('2d').drawImage(g.canvas, 0, 0); return lapis_[i]; };
const takarir = T => { let q = null; for (const b of TK) if (T >= b[0].s - .06) q = b; if (!q) return; const akhir = q[q.length - 1].e, i = TK.indexOf(q); if (T > akhir + .55 && (!TK[i + 1] || TK[i + 1][0].s - akhir > .6)) return;
  g.save(); g.font = '800 104px "Baloo 2"'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const sp = 26, ws = q.map(w => g.measureText(w.w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (q.length - 1), m = Math.min(1, 940 / tot), p = pegas((T - q[0].s + .06) / .35); g.translate(W / 2, 1490); g.scale(m * (.82 + .18 * p), m * (.82 + .18 * p)); let x = -tot / 2; g.textAlign = 'center';
  const tulis = lapis => { let x0 = x; q.forEach((w, j) => { const on = T >= w.s - .03 && T < (q[j + 1]?.s ?? w.e + .3) - .03, z = on ? 1 + .1 * keluar((T - w.s + .03) / .12) : 1; g.save(); g.translate(x0 + ws[j] / 2, 0); g.scale(z, z); if (lapis) { g.fillStyle = on ? '#ffd23d' : '#fff'; g.fillText(w.w, 0, 0); } else { g.strokeStyle = TINTA; g.lineWidth = 30; g.strokeText(w.w, 0, 6); } g.restore(); x0 += ws[j] + sp; }); }; tulis(0); tulis(1); g.restore(); };

window.render = (T, tanpaTeks) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; let i = S.findLastIndex(s => T >= s.mulai); if (i < 0) i = 0; const s = S[i], t = T - s.mulai, L = .3, lama = S[i - 1];
  if (lama && s.masuk && s.masuk !== 'potong' && t < L) { const p = halus(t / L);
    if (s.masuk === 'geser' || s.masuk === 'naik') { const [dx, dy] = s.masuk === 'geser' ? [W, 0] : [0, -H], a = salin(0, lama, s.mulai - .001), b = salin(1, s, T); g.drawImage(a, -dx * p, -dy * p); g.drawImage(b, dx * (1 - p), dy * (1 - p)); }
    else if (s.masuk === 'lingkaran') { const b = salin(1, s, T); lukis(lama, s.mulai - .001); const r = 1300 * p; g.save(); g.beginPath(); g.arc(W / 2, 900, r, 0, 7); g.clip(); g.drawImage(b, 0, 0); g.restore(); g.strokeStyle = TINTA; g.lineWidth = 26; g.beginPath(); g.arc(W / 2, 900, r, 0, 7); g.stroke(); }
    else throw Error('masuk tidak dikenal: ' + s.masuk); }
  else lukis(s, T);
  if (!tanpaTeks) takarir(T); };
window.potret = (T, mutu = .92) => { render(T); return g.canvas.toDataURL('image/jpeg', mutu).slice(23); };
// lembar contoh untuk pemeriksaan: beberapa momen per gambar
window.lembar = (waktu, kol = 4, w = 270) => { const h = w * 16 / 9, c = document.createElement('canvas'); c.width = kol * w; c.height = Math.ceil(waktu.length / kol) * h; const q = c.getContext('2d'); waktu.forEach((T, i) => { render(T); q.drawImage(g.canvas, i % kol * w, Math.floor(i / kol) * h, w, h); q.fillStyle = '#000a'; q.fillRect(i % kol * w, Math.floor(i / kol) * h, 84, 28); q.fillStyle = '#fff'; q.font = '20px sans-serif'; q.fillText(T.toFixed(1) + ' d', i % kol * w + 8, Math.floor(i / kol) * h + 21); }); return c.toDataURL('image/jpeg', .88).slice(23); };
})();
