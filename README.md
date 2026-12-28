# Tapi Tunggu Dulu

Satu topik menjadi satu video animasi vertikal 1080 x 1920, siap diunggah ke YouTube Shorts.

1. Claude menulis naskah, lalu memeriksa ulang fakta dan hitungannya.
2. ElevenLabs membacakan naskah dengan suara Anda, mengikuti arahan emosi per kalimat, sekaligus mengirim waktu tiap huruf.
3. Claude menulis kode animasi yang mengikuti waktu tiap kata. Kode dijalankan, kesalahannya dikirim balik untuk diperbaiki, lalu Claude melihat contoh gambarnya dan merevisi sekali lagi.
4. Chrome dan ffmpeg merekamnya menjadi MP4, lengkap dengan takarir, musik, dan efek suara.

## Jalur tanpa saldo API Claude (dipakai sekarang)

1. Tugas terjadwal di Claude mengikuti `TUGAS.md`: menulis naskah dan animasi, lalu menaruhnya di `antrean/`.
2. Workflow **Rekam antrean** berjalan sendiri: membuat suara di ElevenLabs, merekam, lalu menaruh MP4 di halaman **Releases** beserta judul, deskripsi, dan catatan cek fakta.

Yang diperlukan hanya secret `ELEVENLABS_API_KEY`.

## Jalur dengan API Claude

1. Buka **Settings > Secrets and variables > Actions**, tambahkan dua secret: `ANTHROPIC_API_KEY` dan `ELEVENLABS_API_KEY`. Suara bawaannya "Yusuf"; untuk menggantinya, isi variable `ELEVENLABS_VOICE_ID`.
2. Buka tab **Actions > Buat video > Run workflow**. Isi topik atau kosongkan.
3. Setelah selesai, unduh hasilnya di bagian **Artifacts**. Berkas tersimpan 7 hari.

Mulailah dengan mode **Pratinjau tanpa suara**, supaya kredit ElevenLabs tidak terpakai saat mencoba. Mode **Tes tanpa API key** hanya memutar contoh bawaan.

## Menjalankan di komputer

Perlu Node 20.12 ke atas, Google Chrome, dan ffmpeg.

```
npm install
cp .env.example .env          # lalu isi kuncinya
npm run contoh                # contoh bawaan, tanpa API key
node buat-video.mjs "gimana kalau bumi berhenti berputar"
node buat-video.mjs "topik" --tanpa-suara
node buat-video.mjs --audio narasi.mp3 --waktu narasi.json
node buat-video.mjs --lanjut hasil/<folder>
```

Hasilnya ada di `hasil/<tanggal>-<judul>/`: `video.mp4`, `naskah.json` (termasuk catatan cek fakta), `youtube.json` (judul, deskripsi, tagar), dan `contoh-gambar.jpg`.

## Yang sering diubah

| Ingin mengubah | Berkas |
|---|---|
| Daftar topik | `topik.txt` |
| Gaya bahasa dan pola naskah | `prompt/naskah.md` |
| Selera animasi | `prompt/adegan.md` |
| Tokoh, benda, dan warna | `panggung/kit.js` dan penjelasannya di `panggung/KIT.md` |
| Musik dan efek suara | `lib/suara.mjs` |

## Catatan

- Kode animasi buatan Claude berjalan di Chrome tanpa akses internet.
- Musik dan efek suara dibuat dari nol oleh program ini. Font Baloo 2 dan Lilita One berlisensi SIL OFL 1.1.
- Tonton dulu setiap video dan baca `cek_fakta` sebelum mengunggah.
- Belum ada di tahap ini: unggah ke YouTube, jadwal harian, dan aplikasi untuk menyetujui video.
