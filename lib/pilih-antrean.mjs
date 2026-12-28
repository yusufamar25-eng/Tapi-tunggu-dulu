// Memilih folder antrean tertua yang belum pernah direkam (judulnya belum ada di riwayat.json).
import fs from 'node:fs'; import path from 'node:path';
const baca = f => JSON.parse(fs.readFileSync(f, 'utf8')), sudah = new Set((fs.existsSync('riwayat.json') ? baca('riwayat.json') : []).map(r => r.judul));
const semua = fs.existsSync('antrean') ? fs.readdirSync('antrean').filter(d => fs.existsSync(path.join('antrean', d, 'naskah.json')) && fs.existsSync(path.join('antrean', d, 'adegan.js'))).sort() : [], minta = (process.env.MINTA || '').trim().replace(/^antrean\//, '').replace(/\/$/, '');
if (minta && !semua.includes(minta)) { console.error(`Folder "${minta}" tidak ada. Yang ada: ${semua.join(', ')}`); process.exit(1); }
const pilih = minta || semua.find(d => !sudah.has(baca(path.join('antrean', d, 'naskah.json')).judul)); console.log(pilih ? `Merekam: ${pilih}` : 'Tidak ada naskah baru di antrean.');
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `sumber=${pilih ? 'antrean/' + pilih : ''}\n`);
