#!/usr/bin/env node
// Satu topik -> naskah (Claude) -> suara (ElevenLabs) -> kode animasi (Claude) -> MP4.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { parseArgs } from 'node:util';
import { tanya, ambil, pemakaian } from './lib/claude.mjs'; import { bicara, bisaDiarahkan } from './lib/elevenlabs.mjs'; import { dariHuruf, dariKata, perkiraan, naskahSuara } from './lib/waktu.mjs'; import { periksa, rekam } from './lib/rekam.mjs'; import { jedaDi, selaraskan } from './lib/selaras.mjs'; import { campur, gabung } from './lib/suara.mjs';
const AKAR = path.dirname(fileURLToPath(import.meta.url)), baca = f => fs.readFileSync(path.join(AKAR, f), 'utf8'), json = f => JSON.parse(fs.readFileSync(f, 'utf8'));
if (fs.existsSync(path.join(AKAR, '.env'))) process.loadEnvFile(path.join(AKAR, '.env'));
const { values: o, positionals } = parseArgs({ allowPositionals: true, options: { contoh: { type: 'boolean' }, 'tanpa-suara': { type: 'boolean' }, audio: { type: 'string' }, waktu: { type: 'string' }, lanjut: { type: 'string' }, antrean: { type: 'string' }, fps: { type: 'string', default: '30' }, bantuan: { type: 'boolean', short: 'h' } } });
if (o.bantuan) { console.log(`Pemakaian:
  node buat-video.mjs "bumi tanpa gravitasi"      buat video lengkap
  node buat-video.mjs                             ambil topik berikutnya dari topik.txt, atau Claude yang memilih
  node buat-video.mjs "topik" --tanpa-suara       pratinjau tanpa memakai kredit ElevenLabs
  node buat-video.mjs --audio a.mp3 --waktu a.json   pakai narasi yang sudah ada
  node buat-video.mjs --antrean antrean/<folder>  rekam naskah dan animasi yang sudah ada, tanpa API Claude
  node buat-video.mjs --lanjut hasil/<folder>     teruskan proses yang berhenti
  node buat-video.mjs --contoh                    contoh bawaan, tanpa API key`); process.exit(0); }
const catat = s => console.log(`[${new Date().toTimeString().slice(0, 8)}] ${s}`);
const RIWAYAT = path.join(AKAR, 'riwayat.json'), riwayat = fs.existsSync(RIWAYAT) ? json(RIWAYAT) : [];

async function naskahBaru(topik) {
  const lama = riwayat.slice(-60).map(r => `- ${r.topik}: ${r.judul}`).join('\n') || '(belum ada)';
  const pesan = [{ role: 'user', content: `${topik ? `Topik: ${topik}` : 'Pilih sendiri satu topik "gimana kalau..." yang segar.'}\n\nVideo yang sudah pernah dibuat (jangan diulang, jangan pakai lelucon yang sama):\n${lama}` }];
  const draf = await tanya({ sistem: baca('prompt/naskah.md'), pesan }); pesan.push({ role: 'assistant', content: draf }, { role: 'user', content: 'Periksa ulang setiap klaim sains dan hitungannya seolah Anda ahli yang skeptis. Perbaiki yang salah atau berlebihan, rapikan kalimat yang kaku saat dibaca keras, lalu kirim JSON akhir di dalam <json></json>.' });
  const n = JSON.parse(ambil(await tanya({ sistem: baca('prompt/naskah.md'), pesan }), 'json')); if (!Array.isArray(n.kalimat) || n.kalimat.length < 4) throw Error('Naskah dari Claude tidak lengkap'); n.kalimat = n.kalimat.map(s => s.replace(/\s+/g, ' ').trim()); return n;
}
async function animasi(kerja, naskah, data) {
  const f = path.join(kerja, 'adegan.js'), sistem = `${baca('prompt/adegan.md')}\n\n${baca('panggung/KIT.md')}\n\n# Contoh berkas yang bagus (topik lain, jangan ditiru adegannya)\n${baca('contoh/adegan.js')}`;
  const daftar = naskah.kalimat.map((s, i) => { const w = data.kata.filter(x => x.k === i); return `${i}. [${w[0].s.toFixed(2)}-${w.at(-1).e.toFixed(2)} d] ${s}`; }).join('\n');
  const pesan = [{ role: 'user', content: `Judul: ${naskah.judul}\nMusik awal: ${naskah.musik || 'riang'}\nLama video: ${data.durasi.toFixed(1)} detik\n\nNaskah:\n${daftar}` }]; let dilihat = false, cadangan = null;
  for (let putaran = 1; putaran <= 5; putaran++) {
    catat(`Claude menulis kode animasi (putaran ${putaran})`); const jawab = await tanya({ sistem, pesan, maks: 64000 }); pesan.push({ role: 'assistant', content: jawab });
    if (dilihat && /<bagus\s*\/?>/.test(jawab)) return;
    fs.writeFileSync(f, ambil(jawab, 'kode')); const h = await periksa(kerja, data);
    if (h.salah.length) { catat(`  ${h.salah.length} kesalahan, dikirim balik ke Claude`); if (cadangan) { fs.writeFileSync(f, cadangan); catat('  Revisi gagal, memakai versi sebelumnya yang lolos'); return; } pesan.push({ role: 'user', content: `Kode ini gagal dijalankan:\n${h.salah.join('\n')}\n\nPerbaiki, lalu kirim ulang seluruh berkas di dalam <kode></kode>.` }); continue; }
    fs.writeFileSync(path.join(kerja, 'contoh-gambar.jpg'), h.lembar); if (dilihat) return; dilihat = true; cadangan = fs.readFileSync(f, 'utf8');
    pesan.push({ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: h.lembar.toString('base64') } }, { type: 'text', text: 'Ini dua momen dari setiap adegan, berurutan. Periksa: wajah tertutup label atau takarir, tokoh terpotong atau saling menimpa, gambar yang tidak cocok dengan kalimatnya, adegan kosong. Kalau ada yang perlu diperbaiki, kirim ulang seluruh berkas di dalam <kode></kode>. Kalau semuanya sudah baik, jawab <bagus/> saja.' }] });
  }
  throw Error('Kode animasi tetap gagal setelah beberapa perbaikan. Jalankan lagi dengan --lanjut.');
}

let kerja, naskah, topik = positionals.join(' ').trim(); const tanggal = new Date().toLocaleDateString('sv-SE');
const folder = judul => { const d = path.join(AKAR, 'hasil', `${tanggal}-${judul.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50)}`); fs.mkdirSync(d, { recursive: true }); return d; }, ada = n => fs.existsSync(path.join(kerja, n)), simpan = (n, d) => fs.writeFileSync(path.join(kerja, n), typeof d === 'string' || Buffer.isBuffer(d) ? d : JSON.stringify(d, null, 2));
let bisu = o['tanpa-suara'] || o.contoh;
if (o.lanjut) { kerja = path.resolve(o.lanjut); if (!ada('naskah.json')) throw Error('Folder itu tidak berisi naskah.json'); }
else if (o.antrean) { const d = path.resolve(o.antrean); kerja = folder(json(path.join(d, 'naskah.json')).judul); for (const n of ['naskah.json', 'adegan.js']) fs.copyFileSync(path.join(d, n), path.join(kerja, n)); }
else if (o.contoh) { kerja = folder('contoh bumi tanpa gravitasi'); for (const n of ['naskah.json', 'adegan.js']) fs.copyFileSync(path.join(AKAR, 'contoh', n), path.join(kerja, n)); }
else if (o.audio) { if (!o.waktu) throw Error('--audio perlu --waktu (berkas JSON waktu kata dari ElevenLabs)'); const w = json(o.waktu), k = dariKata(w); kerja = folder(topik || path.parse(o.audio).name); simpan('naskah.json', { topik: topik || k.kalimat[0], judul: topik || k.kalimat[0].slice(0, 40), musik: 'riang', kalimat: k.kalimat }); fs.copyFileSync(o.audio, path.join(kerja, 'suara.mp3')); simpan('waktu.json', { kata: k.kata }); }
else { if (!topik && fs.existsSync(path.join(AKAR, 'topik.txt'))) topik = baca('topik.txt').split('\n').map(s => s.trim()).find(s => s && !s.startsWith('#') && !riwayat.some(r => r.pilihan === s)) || ''; catat(topik ? `Topik: ${topik}` : 'Claude memilih topik'); naskah = await naskahBaru(topik); naskah.pilihan = topik || null; kerja = folder(naskah.judul); simpan('naskah.json', naskah); }
naskah = json(path.join(kerja, 'naskah.json')); catat(`Naskah siap: ${naskah.judul} (${naskah.kalimat.join(' ').split(/\s+/).length} kata)`);

if (!ada('waktu.json')) { if (bisu) simpan('waktu.json', perkiraan(naskah.kalimat)); else { catat('ElevenLabs membuat suara'); const s = await bicara((bisaDiarahkan ? naskahSuara(naskah.kalimat, naskah.bicara) : naskah.kalimat).join(' ')); simpan('suara.mp3', s.mp3); simpan('waktu.json', s.waktu); } }
const w = json(path.join(kerja, 'waktu.json')), kasar = w.kata || dariHuruf(w, naskah.kalimat), kata = ada('suara.mp3') ? selaraskan(kasar, jedaDi(path.join(kerja, 'suara.mp3'))).kata : kasar, data = { kalimat: naskah.kalimat, kata, durasi: Math.round((kata.at(-1).e + 1.2) * 30) / 30 };
if (!ada('adegan.js') || (o.lanjut && process.env.ANTHROPIC_API_KEY && (await periksa(kerja, data)).salah.length)) await animasi(kerja, naskah, data);
const cek = await periksa(kerja, data); if (cek.salah.length) throw Error(cek.salah.join('\n')); simpan('contoh-gambar.jpg', cek.lembar);
catat(`Merekam ${data.durasi.toFixed(1)} detik`); const gambar = await rekam(kerja, data, { fps: Number(o.fps), pekerja: Number(process.env.PEKERJA) || 2, kabar: p => catat(`  ${Math.round(p * 100)}%`) });
catat('Mencampur suara'); const wav = await campur(kerja, { durasi: data.durasi, bunyi: cek.info.bunyi, musik: cek.info.musik.length && cek.info.musik[0].t === 0 ? cek.info.musik : [{ t: 0, nama: naskah.musik || 'riang' }, ...cek.info.musik], narasi: ada('suara.mp3') ? path.join(kerja, 'suara.mp3') : null, benih: naskah.judul });
const hasil = path.join(kerja, 'video.mp4'); await gabung(gambar, wav, hasil); fs.unlinkSync(gambar); fs.unlinkSync(wav); if (naskah.youtube) { const y = naskah.youtube; simpan('youtube.json', y); simpan('catatan.md', `**Judul YouTube**\n\n${y.judul}\n\n**Deskripsi**\n\n${y.deskripsi}\n\n${(y.tagar || []).map(t => '#' + t.replace(/^#/, '')).join(' ')}\n\n**Cek fakta sebelum diunggah**\n\n${(naskah.cek_fakta || []).map(c => '- ' + c).join('\n')}\n`); }
if (!o.contoh && !riwayat.some(r => r.judul === naskah.judul)) { riwayat.push({ tanggal, topik: naskah.topik, judul: naskah.judul, ...(naskah.pilihan ? { pilihan: naskah.pilihan } : {}) }); fs.writeFileSync(RIWAYAT, JSON.stringify(riwayat, null, 2)); }
if (pemakaian.keluar) catat(`Token Claude: ${pemakaian.masuk} masuk, ${pemakaian.keluar} keluar`); catat(`Selesai: ${path.relative(process.cwd(), hasil)}`);
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `folder=${path.relative(process.cwd(), kerja)}\n`);
