// Memanggil Claude API. Kuncinya dibaca dari ANTHROPIC_API_KEY.
const tidur = ms => new Promise(r => setTimeout(r, ms));
export const pemakaian = { masuk: 0, keluar: 0 };
export async function tanya({ sistem, pesan, maks = 32000 }) {
  const kunci = process.env.ANTHROPIC_API_KEY; if (!kunci) throw Error('ANTHROPIC_API_KEY belum diisi');
  const url = (process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com') + '/v1/messages', model = process.env.CLAUDE_MODEL || 'claude-opus-5-6';
  for (let coba = 1; ; coba++) {
    let r; try { r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': kunci, 'anthropic-version': '2023-06-01' }, body: JSON.stringify({ model, max_tokens: maks, stream: true, system: sistem, messages: pesan }) }); } catch (e) { if (coba >= 5) throw Error('Tidak bisa menghubungi Claude: ' + e.message); await tidur(2000 * 2 ** coba); continue; }
    if (!r.ok) { const e = (await r.text()).slice(0, 500); if ((r.status === 429 || r.status >= 500) && coba < 5) { await tidur(2000 * 2 ** coba); continue; } throw Error(`Claude menjawab ${r.status}: ${e}`); }
    let sisa = '', teks = '', henti = null, gagal = null; const dec = new TextDecoder();
    for await (const b of r.body) { sisa += dec.decode(b, { stream: true }); const baris = sisa.split('\n'); sisa = baris.pop(); for (const s of baris) { if (!s.startsWith('data:')) continue; const d = JSON.parse(s.slice(5)); if (d.type === 'content_block_delta' && d.delta.type === 'text_delta') teks += d.delta.text; if (d.type === 'message_start') pemakaian.masuk += d.message?.usage?.input_tokens || 0; if (d.type === 'message_delta') { henti = d.delta.stop_reason; pemakaian.keluar += d.usage?.output_tokens || 0; } if (d.type === 'error') gagal = d.error; } }
    if (gagal) { if (coba < 5) { await tidur(2000 * 2 ** coba); continue; } throw Error('Claude: ' + gagal.message); }
    if (henti === 'max_tokens') throw Error('Jawaban Claude terpotong. Naikkan batas maks.'); if (henti === 'refusal') throw Error('Claude menolak topik ini. Coba topik lain.');
    return teks;
  }
}
export const ambil = (teks, tag) => { const m = teks.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`)); if (!m) throw Error(`Claude tidak mengirim <${tag}>`); return m[1].trim().replace(/^```\w*\n|\n```$/g, ''); };
