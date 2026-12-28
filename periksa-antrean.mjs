#!/usr/bin/env node
// Memeriksa satu folder antrean tanpa internet dan tanpa API key: node periksa-antrean.mjs antrean/<folder>
import fs from 'node:fs'; import path from 'node:path'; import { periksa } from './lib/rekam.mjs'; import { dariHuruf, perkiraan, naskahSuara } from './lib/waktu.mjs';
const d = path.resolve(process.argv[2] || ''), n = JSON.parse(fs.readFileSync(path.join(d, 'naskah.json'), 'utf8')), salah = [];
for (const f of ['topik', 'judul', 'musik', 'kalimat', 'bicara', 'youtube', 'cek_fakta']) if (!n[f]) salah.push(`naskah.json belum punya "${f}"`);
if (n.bicara?.length !== n.kalimat?.length) salah.push('"bicara" harus sebanyak "kalimat"'); else naskahSuara(n.kalimat, n.bicara).forEach((b, i) => { if (b === n.kalimat[i] && n.bicara[i] !== n.kalimat[i]) salah.push(`bicara ${i}: katanya tidak sama persis dengan kalimatnya`); });
const kata = n.kalimat.join(' ').split(/\s+/).length; let lembar;
// waktu bicara sebenarnya baru diketahui setelah suara dibuat, jadi adegan harus tahan suara cepat maupun lambat
if (!salah.length) for (const laju of [1, .8, 1.3]) { const w = perkiraan(n.kalimat), k = dariHuruf({ ...w, character_start_times_seconds: w.character_start_times_seconds.map(x => x * laju), character_end_times_seconds: w.character_end_times_seconds.map(x => x * laju) }, n.kalimat), r = await periksa(d, { kalimat: n.kalimat, kata: k, durasi: k.at(-1).e + 1.2 }); r.salah.forEach(s => salah.push(`(laju ${laju}) ${s}`)); if (laju === 1) lembar = r.lembar; if (r.salah.length) break; }
if (salah.length) { console.error('BELUM LOLOS\n' + salah.join('\n')); process.exit(1); }
fs.mkdirSync('hasil', { recursive: true }); fs.writeFileSync('hasil/periksa.jpg', lembar); console.log(`LOLOS: ${n.judul}, ${kata} kata, perkiraan ${Math.round(kata * .52)} detik. Lihat gambarnya di hasil/periksa.jpg`);
