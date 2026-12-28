// Membuka panggung di Chrome tanpa layar, memeriksa adegan, dan merekam MP4.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { chromium } from 'playwright-core';
const AKAR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'panggung');
const JENIS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const chrome = () => process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p => fs.existsSync(p));

export async function bukaPanggung(kerja, data) {
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), dasar = u.startsWith('/kerja/') ? kerja : AKAR, f = path.join(dasar, path.normalize(u.replace('/kerja/', '/'))); if (!f.startsWith(dasar) || !fs.existsSync(f) || !JENIS[path.extname(f)]) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': JENIS[path.extname(f)] }); fs.createReadStream(f).pipe(r); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const url = `http://127.0.0.1:${srv.address().port}/`;
  const exe = chrome(); if (!exe) throw Error('Google Chrome tidak ditemukan. Pasang Chrome atau isi CHROME=/lokasi/chrome'); const br = await chromium.launch({ executablePath: exe });
  const halaman = async () => { const c = await br.newContext({ viewport: { width: 540, height: 960 } }), p = await c.newPage(); await c.route('**', r => r.request().url().startsWith(url) ? r.continue() : r.abort()); // kode buatan AI tidak boleh mengakses internet
    await p.goto(url + 'index.html'); p.info = await p.evaluate(d => siapkan(d), data); return p; };
  return { halaman, tutup: async () => { await br.close(); srv.close(); } };
}
const rapi = e => String(e.message || e).split('\n').filter(x => !/node_modules|playwright/.test(x)).slice(0, 4).join('\n').replace(/http:\/\/127[^\s)]*/g, m => 'adegan.js' + (m.match(/:\d+:\d+$/) || [''])[0]);

// Menggambar beberapa momen tiap adegan. Hasil: daftar kesalahan + satu lembar gambar contoh.
export async function periksa(kerja, data) {
  const P = await bukaPanggung(kerja, data); try { let p; try { p = await P.halaman(); } catch (e) { return { salah: [rapi(e)] }; }
    const salah = []; for (const [i, a] of p.info.adegan.entries()) for (const f of [0, .1, .35, .6, .85, .999]) { const T = a.mulai + (a.selesai - a.mulai) * f; try { await p.evaluate(T => render(T), T); } catch (e) { salah.push(`Adegan ${i} (kalimat ${a.kalimat}) di detik ${T.toFixed(2)}: ${rapi(e)}`); break; } }
    if (salah.length) return { salah }; const w = p.info.adegan.flatMap(a => [.3, .8].map(f => a.mulai + (a.selesai - a.mulai) * f)); return { salah, info: p.info, lembar: Buffer.from(await p.evaluate(([w, n]) => lembar(w, n), [w, w.length > 16 ? 6 : 4]), 'base64') };
  } finally { await P.tutup(); }
}
export const jalan = (cmd, arg, masukan) => new Promise((ok, no) => { const c = spawn(cmd, arg, { stdio: [masukan ? 'pipe' : 'ignore', 'ignore', 'pipe'] }); let e = ''; c.stderr.on('data', d => e = (e + d).slice(-2000)); c.on('error', no); c.on('close', k => k ? no(Error(`${cmd} gagal: ${e}`)) : ok()); if (masukan) masukan(c.stdin); });

export async function rekam(kerja, data, { fps = 30, pekerja = 2, kabar = () => {} } = {}) {
  const P = await bukaPanggung(kerja, data), total = Math.ceil(data.durasi * fps), per = Math.ceil(total / pekerja); let n = 0;
  try { const bagian = await Promise.all([...Array(pekerja).keys()].map(async i => { const p = await P.halaman(), f = path.join(kerja, `bagian${i}.mp4`);
      await jalan('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(fps), f], async inp => { inp.on('error', () => {}); for (let j = i * per; j < Math.min(total, (i + 1) * per); j++) { const b = Buffer.from(await p.evaluate(T => potret(T), j / fps), 'base64'); if (!inp.write(b)) await new Promise(r => inp.once('drain', r)); if (++n % 150 === 0) kabar(n / total); } inp.end(); }); return f; }));
    const daftar = path.join(kerja, 'bagian.txt'), out = path.join(kerja, 'gambar.mp4'); fs.writeFileSync(daftar, bagian.map(f => `file '${path.basename(f)}'`).join('\n')); await jalan('ffmpeg', ['-y', '-f', 'concat', '-i', daftar, '-c', 'copy', out]); for (const f of [...bagian, daftar]) fs.unlinkSync(f); return out;
  } finally { await P.tutup(); }
}
