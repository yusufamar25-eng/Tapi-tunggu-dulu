# Tugas harian: satu naskah dan animasi baru

Dikerjakan oleh tugas terjadwal Claude, tanpa API key. GitHub membuat suara dan videonya setelah folder baru masuk ke `antrean/`.

1. Baca `prompt/naskah.md`, `prompt/adegan.md`, `panggung/KIT.md`, `riwayat.json`, dan satu adegan terbaru di `antrean/` sebagai contoh mutu.
2. Pilih topik: baris pertama di `topik.txt` yang belum ada di `riwayat.json` atau `antrean/`. Kalau habis, pilih sendiri. Jangan mengulang topik, lelucon, atau urutan adegan yang sudah ada.
3. Buat `antrean/<tanggal>-<judul-singkat>/naskah.json` dengan isi seperti di `prompt/naskah.md`. Hitung ulang setiap angka. Kalau sebuah klaim tidak bisa dipastikan, cari sumbernya atau ganti klaimnya.
4. Buat `adegan.js` di folder yang sama. Pakai `a.saat('kata')` untuk semua waktu, karena lama bicara baru diketahui setelah suara dibuat.
5. Jalankan `npm ci` lalu `node periksa-antrean.mjs antrean/<folder>`. Perbaiki sampai LOLOS.
6. Lihat `hasil/periksa.jpg`. Perbaiki wajah yang tertutup, tokoh yang terpotong, layar kosong, dan gambar yang tidak cocok dengan kalimatnya. Cukup satu putaran perbaikan, supaya hemat.
7. Commit hanya folder antrean yang baru, lalu push ke `main`. Jangan mengubah berkas lain.
