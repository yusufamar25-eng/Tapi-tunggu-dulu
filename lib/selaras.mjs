// Merapikan waktu kata dengan mendengarkan jeda di rekaman. Waktu dari model v4 bisa telat sepersekian detik,
// dan akhir katanya sering ikut memuat jeda.
import { spawnSync } from 'node:child_process';
export function jedaDi(mp3) {
  const q = spawnSync('ffmpeg', ['-v', 'error', '-i', mp3, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], { maxBuffer: 2 ** 28 }); if (q.status) throw Error('Suara tidak bisa dibaca: ' + q.stderr);
  const x = new Float32Array(q.stdout.buffer.slice(q.stdout.byteOffset, q.stdout.byteOffset + (q.stdout.length & ~3))), e = []; for (let i = 0; i + 320 <= x.length; i += 160) { let s = 0; for (let j = i; j < i + 320; j++) s += x[j] * x[j]; e.push(Math.sqrt(s / 320)); }
  const keras = [...e].sort((a, b) => a - b)[Math.floor(e.length * .8)], batas = keras * .07, out = []; for (let i = 0; i < e.length;) { if (e[i] >= batas) { i++; continue; } let j = i; while (j < e.length && e[j] < batas) j++; if (j - i >= 12) out.push([i / 100 + .01, j / 100 + .005]); i = j; }
  return { jeda: out, lama: x.length / 16000 };
}
export function selaraskan(kata, { jeda, lama }) {
  const K = kata.map(k => ({ ...k })), geser = [], pakai = new Set();
  // mulai kata yang berada tepat setelah jeda nyata ditarik ke akhir jeda itu
  const calon = []; for (const [, b] of jeda) K.forEach((k, i) => { const d = k.s - b; if (d > -.1 && d < .32) calon.push([Math.abs(d - .05), i, b]); });
  const dipakai = new Set(); for (const [, i, b] of calon.sort((p, q) => p[0] - q[0])) { if (pakai.has(i) || dipakai.has(b)) continue; pakai.add(i); dipakai.add(b); geser.push(K[i].s - b); K[i].baru = b; }
  const tengah = geser.length > 2 ? [...geser].sort((a, b) => a - b)[geser.length >> 1] : 0, umum = Math.max(-.12, Math.min(.12, tengah));
  K.forEach(k => { k.s = k.baru ?? Math.max(0, k.s - umum); delete k.baru; }); for (let i = 1; i < K.length; i++) if (K[i].s < K[i - 1].s + .04) K[i].s = K[i - 1].s + .04;
  K.forEach((k, i) => { let e = Math.min(k.e, K[i + 1]?.s ?? lama); const j = jeda.find(([a, b]) => a > k.s + .08 && a < e && b >= e - .25); if (j) e = j[0]; k.e = Math.max(k.s + .04, e); });
  return { kata: K, geser: umum, cocok: pakai.size };
}
