// Mengubah data waktu ElevenLabs menjadi daftar kata: {w, s, e, k} = kata, mulai, selesai, nomor kalimat.
const nomori = (kata, kalimat) => { let i = 0; kalimat.forEach((s, k) => { const n = s.trim().split(/\s+/).length; for (let j = 0; j < n && i < kata.length; j++, i++) kata[i].k = k; }); while (i < kata.length) kata[i++].k = kalimat.length - 1; return kata; };

const TAG = /\[[^\]]*\]/g, inti = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
// Teks untuk ElevenLabs: boleh berisi arahan emosi seperti [excited], tetapi katanya harus sama dengan naskah.
export const naskahSuara = (kalimat, arahan) => kalimat.map((s, i) => { const a = arahan?.[i], k = t => t.replace(TAG, ' ').split(/\s+/).map(inti).filter(Boolean).join(' '); return a && k(a) === k(s) && a.replace(TAG, ' ').trim().split(/\s+/).length === s.split(/\s+/).length ? a.replace(/\s+/g, ' ').trim() : s; });

export function dariHuruf(al, kalimat) { // jawaban text-to-speech/with-timestamps
  const h = al.characters, s = al.character_start_times_seconds, e = al.character_end_times_seconds, out = []; let q = null, tag = false;
  h.forEach((c, i) => { if (c === '[') tag = true; if (tag) { if (c === ']') tag = false; q = null; return; } if (/\s/.test(c)) { q = null; return; } if (!q) out.push(q = { w: '', s: s[i], e: e[i] }); q.w += c; q.e = e[i]; });
  const asli = kalimat.join(' ').split(/\s+/); if (out.length !== asli.length) throw Error(`Jumlah kata di suara (${out.length}) berbeda dari naskah (${asli.length})`); out.forEach((x, i) => { x.w = asli[i]; });
  return nomori(out, kalimat);
}
export function dariKata(json) { // hasil speech to text: {words:[{text,start,end,type}]}. Naskah ikut dibentuk dari sini.
  let tag = false; const w = (json.words || json).filter(x => { const t = x.text ?? x.word ?? '', awal = t.startsWith('['); if (awal) tag = true; const buang = tag; if (t.includes(']')) tag = false; return !buang; }).filter(x => (x.type ?? 'word') === 'word' && (x.text ?? x.word).trim()).map(x => ({ w: (x.text ?? x.word).trim(), s: x.start, e: x.end }));
  const kalimat = []; let b = []; for (const x of w) { b.push(x.w); if (/[.!?]["”]?$/.test(x.w)) { kalimat.push(b.join(' ')); b = []; } } if (b.length) kalimat.push(b.join(' '));
  return { kata: nomori(w, kalimat), kalimat };
}
export function perkiraan(kalimat) { // tanpa suara: kira-kira 15 huruf per detik, untuk pratinjau gratis
  const characters = [], a = [], b = []; let t = .15; for (const c of kalimat.join(' ')) { characters.push(c); a.push(t); t += /\s/.test(c) ? .05 : /[.!?]/.test(c) ? .42 : /,/.test(c) ? .2 : .066; b.push(t); }
  return { characters, character_start_times_seconds: a, character_end_times_seconds: b };
}
