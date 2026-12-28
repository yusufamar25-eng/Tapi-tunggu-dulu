// Membuat narasi dengan suara Anda. Audio dan waktu tiap huruf datang dalam satu jawaban, jadi tidak perlu speech to text.
export const model = process.env.ELEVENLABS_MODEL || 'eleven_v4', bisaDiarahkan = /_v[34]/.test(model); // v3 dan v4 mengerti arahan emosi [excited], model lama tidak
export async function bicara(teks) {
  const kunci = process.env.ELEVENLABS_API_KEY, suara = process.env.ELEVENLABS_VOICE_ID; if (!kunci) throw Error('ELEVENLABS_API_KEY belum diisi'); if (!suara) throw Error('ELEVENLABS_VOICE_ID belum diisi');
  const url = (process.env.ELEVENLABS_BASE_URL || 'https://api.elevenlabs.io') + `/v1/text-to-speech/${encodeURIComponent(suara)}/with-timestamps?output_format=mp3_44100_128`;
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', 'xi-api-key': kunci }, body: JSON.stringify({ text: teks, model_id: model, ...(/_v[34]/.test(model) ? { language_code: 'id' } : {}) }) });
  if (!r.ok) throw Error(`ElevenLabs menjawab ${r.status}: ${(await r.text()).slice(0, 400)}`);
  const j = await r.json(); if (!j.audio_base64 || !j.alignment) throw Error('ElevenLabs tidak mengirim audio atau waktunya'); return { mp3: Buffer.from(j.audio_base64, 'base64'), waktu: j.alignment };
}
