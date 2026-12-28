// Musik latar dan efek suara dibuat dari nol (tidak ada berkas berhak cipta), lalu dicampur dengan narasi.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { jalan } from './rekam.mjs';
const SR = 48000, TAU = Math.PI * 2, nada = m => 440 * 2 ** ((m - 69) / 12), jepit = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const acak = benih => { let s = benih >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32; };
const hash = t => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
// fn(t, i) mengembalikan sampel; ditambahkan ke buffer mulai detik t0
const tambah = (b, t0, lama, kuat, fn) => { const a = Math.round(t0 * SR), n = Math.round(lama * SR); for (let i = 0; i < n; i++) { const j = a + i; if (j < 0) continue; if (j >= b.length) return; b[j] += fn(i / SR, i) * kuat * Math.min(1, (n - i) / 400); } };
const petik = (b, t, m, kuat, lama = .9, r) => { const N = Math.round(SR / nada(m)), d = new Float32Array(N); let q = 0; for (let i = 0; i < N; i++) { q = q * .45 + (r() * 2 - 1) * .55; d[i] = q; } let i = 0; tambah(b, t, lama, kuat, u => { const v = d[i], j = (i + 1) % N; d[i] = (v + d[j]) * .4982; i = j; return v * Math.exp(-u * 1.8) * 1.6; }); };
const marimba = (b, t, m, kuat, lama = .7) => { const f = nada(m); tambah(b, t, lama, kuat, u => (Math.sin(TAU * f * u) * Math.exp(-u * 6) + .28 * Math.sin(TAU * f * 3.98 * u) * Math.exp(-u * 22) + .08 * Math.sin(TAU * f * 9.6 * u) * Math.exp(-u * 60)) * Math.min(1, u * 500)); };
const bas = (b, t, m, kuat, lama = .5) => { const f = nada(m); tambah(b, t, lama, kuat, u => (Math.sin(TAU * f * u) + .3 * Math.sin(TAU * f * 2 * u)) * Math.exp(-u * 3.4) * Math.min(1, u * 200)); };
const pad = (b, t, m, kuat, lama) => { const f = nada(m); tambah(b, t, lama, kuat, u => (Math.sin(TAU * f * u) + .5 * Math.sin(TAU * f * 1.004 * u) + .25 * Math.sin(TAU * f * 2 * u)) * Math.min(1, u * 1.6) * Math.min(1, (lama - u) * 1.6)); };
const kick = (b, t, k) => tambah(b, t, .22, k, u => Math.sin(TAU * (48 * u + 7 * (1 - Math.exp(-u * 28)))) * Math.exp(-u * 15));
const desis = (b, t, k, lama, r) => { let p = 0; tambah(b, t, lama, k, u => { const x = r() * 2 - 1, y = x - p; p = x; return y * Math.exp(-u * 5 / lama) * .6; }); };

const GAYA = {
  riang: { bpm: 118, akor: [[60, 64, 67], [67, 71, 74], [69, 72, 76], [65, 69, 72]], skala: [72, 74, 76, 79, 81, 84] },
  santai: { bpm: 94, akor: [[65, 69, 72], [64, 67, 72], [62, 65, 69], [60, 64, 67]], skala: [72, 74, 76, 79, 81] },
  misterius: { bpm: 88, akor: [[57, 60, 64], [53, 57, 60], [57, 60, 64], [52, 56, 59]], skala: [69, 71, 72, 76, 77, 80] },
  tegang: { bpm: 132, akor: [[52, 55, 59], [52, 55, 59], [48, 52, 55], [47, 51, 54]], skala: [64, 67, 70, 71, 74] },
};
export const MUSIK = [...Object.keys(GAYA), 'diam'];
function musik(b, t0, t1, nama, benih) { const G = GAYA[nama]; if (!G) return; const r = acak(benih), q = 60 / G.bpm, L = new Float32Array(Math.ceil((t1 - t0) * SR)), motif = [...Array(8)].map(() => r() < .72 ? Math.floor(r() * G.skala.length) : -1);
  for (let bar = 0; bar * 4 * q < t1 - t0; bar++) { const T = bar * 4 * q, A = G.akor[bar % 4], lagu = bar % 4 === 3 ? motif.map(x => x < 0 ? x : (x + 2) % G.skala.length) : motif;
    if (nama === 'riang') { for (let i = 0; i < 4; i++) { kick(L, T + i * q, .42); desis(L, T + (i + .5) * q, .16, .07, r); for (const [j, m] of A.entries()) petik(L, T + (i + .5) * q + j * .011, m, .16, .34, r); } bas(L, T, A[0] - 24, .34); bas(L, T + 2 * q, A[2] - 24, .28); lagu.forEach((x, i) => x >= 0 && marimba(L, T + i * q / 2, G.skala[x], .2)); }
    if (nama === 'santai') { for (let i = 0; i < 8; i++) petik(L, T + i * q / 2, A[[0, 1, 2, 1][i % 4]] + (i === 4 ? 12 : 0), .24, 1, r); bas(L, T, A[0] - 24, .3, 1.2); lagu.forEach((x, i) => x >= 0 && i % 2 === 0 && marimba(L, T + i * q / 2, G.skala[x], .15, 1)); desis(L, T + q, .07, .09, r); desis(L, T + 3 * q, .07, .09, r); }
    if (nama === 'misterius') { for (const m of A) pad(L, T, m, .055, 4 * q); for (let i = 0; i < 8; i++) marimba(L, T + i * q / 2, A[[0, 2, 1, 2][i % 4]] - 12, .19, .5); bas(L, T, A[0] - 24, .3, 1.4); lagu.forEach((x, i) => x >= 0 && i % 3 === 0 && marimba(L, T + i * q / 2 + q / 4, G.skala[x], .12, 1.2)); }
    if (nama === 'tegang') { for (let i = 0; i < 8; i++) { bas(L, T + i * q / 2, A[0] - 12, .26, .2); if (i % 2 === 0) kick(L, T + i * q / 2, .5); desis(L, T + i * q / 2, .09, .05, r); } lagu.forEach((x, i) => x >= 0 && marimba(L, T + i * q / 2, G.skala[x], .13)); } }
  const n = L.length, a = Math.round(t0 * SR); for (let i = 0; i < n && a + i < b.length; i++) b[a + i] += L[i] * Math.min(1, i / 1500, (n - i) / 4000); }

const EFEK = {
  klik(b, t, k, r) { desis(b, t, k * .9, .03, r); tambah(b, t, .05, k * .6, u => Math.sin(TAU * 1900 * u) * Math.exp(-u * 90)); tambah(b, t + .06, .09, k * .7, u => Math.sin(TAU * 170 * u) * Math.exp(-u * 40)); },
  pop(b, t, k) { tambah(b, t, .12, k * .75, u => Math.sin(TAU * (330 * u + 2600 * u * u)) * Math.exp(-u * 26)); },
  gelembung(b, t, k, r) { for (let i = 0; i < 7; i++) { const f = 380 + r() * 700; tambah(b, t + i * .075 + r() * .04, .09, k * .34, u => Math.sin(TAU * (f * u + f * 4.5 * u * u)) * Math.exp(-u * 30) * Math.min(1, u * 300)); } },
  tuing(b, t, k) { tambah(b, t, .55, k * .5, u => { const f = 190 + 130 * Math.exp(-u * 4); return Math.sin(TAU * f * u + 5 * Math.sin(TAU * 15 * u) * Math.exp(-u * 5)) * Math.exp(-u * 6); }); },
  wus(b, t, k, r) { let l = 0, h = 0; tambah(b, t - .05, .42, k * 1.1, u => { const e = Math.sin(Math.PI * jepit(u / .42)) ** 2, c = .04 + .26 * e; l += ((r() * 2 - 1) - l) * c; h += (l - h) * .02; return (l - h) * e; }); },
  angin(b, t, k, r) { let l = 0, h = 0; tambah(b, t, 2, k * .75, u => { const e = Math.sin(Math.PI * jepit(u / 2)), c = .03 + .03 * Math.sin(u * 5); l += ((r() * 2 - 1) - l) * c; h += (l - h) * .008; return (l - h) * e; }); },
  ding(b, t, k) { for (const [f, a, d] of [[1568, .3, 4], [3136, .12, 7], [4699, .05, 11]]) tambah(b, t, 1, k * a, u => Math.sin(TAU * f * u) * Math.exp(-u * d)); },
  gores(b, t, k, r) { let l = 0; tambah(b, t, .5, k * .95, u => { const v = Math.abs(Math.sin(u * 21)) * (1 - u / .5) + .05; l += ((r() * 2 - 1) - l) * jepit(v * .6); return (l * .9 + .3 * Math.sin(TAU * 520 * Math.sin(u * 21))) * v; }); },
  jatuh(b, t, k, r) { tambah(b, t, .4, k * .95, u => Math.sin(TAU * (52 * u + 9 * (1 - Math.exp(-u * 22)))) * Math.exp(-u * 9)); desis(b, t, k * .35, .06, r); },
  turun(b, t, k) { tambah(b, t, .75, k * .26, u => Math.sin(TAU * (1250 * u - 620 * u * u)) * Math.min(1, u * 40) * (1 - u / .75)); },
  naik(b, t, k) { tambah(b, t, .6, k * .26, u => Math.sin(TAU * (420 * u + 760 * u * u)) * Math.min(1, u * 40) * (1 - u / .6)); },
  ledak(b, t, k, r) { let l = 0; tambah(b, t, 1.1, k * 1.5, u => { l += ((r() * 2 - 1) - l) * (.02 + .3 * Math.exp(-u * 7)); return l * Math.exp(-u * 3.6); }); EFEK.jatuh(b, t, k, r); },
  kring(b, t, k) { for (let i = 0; i < 10; i++) tambah(b, t + i * .06, .07, k * .24, u => (Math.sin(TAU * 2200 * u) + Math.sin(TAU * 2780 * u)) * Math.exp(-u * 30)); },
  meong(b, t, k) { tambah(b, t, .6, k * .3, u => { const f = 520 + 260 * Math.sin(Math.PI * jepit(u / .5)), e = Math.sin(Math.PI * jepit(u / .6)); let s = 0; for (let h = 1; h < 7; h++) s += Math.sin(TAU * f * h * u) / h * (h === 2 || h === 3 ? 1.5 : .7); return s * e * .5; }); },
};
export const NAMA_EFEK = Object.keys(EFEK);

// menyamakan keras suara narasi, berapa pun volume aslinya
const rmsBicara = x => { const n = 2400, a = []; for (let i = 0; i + n < x.length; i += n) { let q = 0; for (let j = i; j < i + n; j++) q += x[j] * x[j]; a.push(Math.sqrt(q / n)); } a.sort((p, q) => q - p); const k = a.slice(0, Math.ceil(a.length * .6)); return Math.sqrt(k.reduce((p, q) => p + q * q, 0) / k.length) || 1; };
const ratakan = v => { const g = .15 / rmsBicara(v); for (let i = 0; i < v.length; i++) { const x = v[i] * g; v[i] = Math.abs(x) < .6 ? x : Math.sign(x) * (.6 + .35 * Math.tanh((Math.abs(x) - .6) / .35)); } };

export async function campur(kerja, { durasi, bunyi, musik: M, narasi, benih }) {
  const n = Math.ceil(durasi * SR), m = new Float32Array(n), e = new Float32Array(n), h = hash(benih); let v = null;
  if (narasi) { const q = spawnSync('ffmpeg', ['-v', 'error', '-i', narasi, '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 2 ** 29 }); if (q.status) throw Error('Narasi tidak bisa dibaca: ' + q.stderr); v = new Float32Array(q.stdout.buffer.slice(q.stdout.byteOffset, q.stdout.byteOffset + (q.stdout.length & ~3))); ratakan(v); }
  const L = M.length ? M : [{ t: 0, nama: 'riang' }]; L.forEach((x, i) => musik(m, x.t, L[i + 1]?.t ?? durasi, x.nama, h + i)); const r = acak(h + 99); for (const b of bunyi) { if (!EFEK[b.nama]) throw Error('efek suara tidak dikenal: ' + b.nama); EFEK[b.nama](e, b.t, b.kuat ?? 1, r); }
  // musik mengecil otomatis saat ada suara
  const out = Buffer.alloc(44 + n * 2); let env = 0; const km = v ? .3 : .55, ke = v ? .42 : .6, akhir = n - SR * .8; const mix = new Float32Array(n); let pk = 0;
  for (let i = 0; i < n; i++) { const s = v ? v[i] || 0 : 0, a = Math.abs(s); env += (a - env) * (a > env ? .004 : .00006); const x = s + m[i] * km * (1 - .5 * jepit(env * 9)) * (i > akhir ? (n - i) / (SR * .8) : 1) + e[i] * ke; mix[i] = x; pk = Math.max(pk, Math.abs(x)); }
  const g = pk > .95 ? .95 / pk : 1; out.write('RIFF', 0); out.writeUInt32LE(36 + n * 2, 4); out.write('WAVEfmt ', 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(1, 22); out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 2, 28); out.writeUInt16LE(2, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) out.writeInt16LE(Math.round(mix[i] * g * 32767), 44 + i * 2); const f = path.join(kerja, 'campuran.wav'); fs.writeFileSync(f, out); return f;
}
export const gabung = (gambar, wav, hasil) => jalan('ffmpeg', ['-y', '-i', gambar, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-ac', '2', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', hasil]);
