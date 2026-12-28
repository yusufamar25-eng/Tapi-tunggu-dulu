# Kit gambar

Kanvas 1080 x 1920, titik (0,0) di kiri atas. Semua fungsi ada di objek global `k`. Sudut memakai derajat. Kode berupa JavaScript biasa, tanpa import, tanpa internet, tanpa Math.random (pakai `k.acak(benih)`), tanpa Date.

## Bentuk berkas
```js
adegan([
  { kalimat: [0], masuk: 'geser', musik: 'riang', bunyi: [['pop', a => a.saat('sandal')]], gambar(a) { ... } },
])
```
- `kalimat`: nomor kalimat naskah yang dicakup. Semua kalimat harus terpakai, berurutan, tepat sekali.
- `masuk`: `potong` (bawaan), `geser`, `naik`, `lingkaran`.
- `musik`: mengganti musik mulai adegan ini. `riang`, `santai`, `misterius`, `tegang`, `diam`.
- `bunyi`: `[nama, detik sejak adegan mulai atau fungsi(a), kuat 0..1]`. Nama: klik, pop, gelembung, tuing, wus, angin, ding, gores, jatuh, turun, naik, ledak, kring, meong.
- `gambar(a)` dipanggil di setiap frame dan harus menggambar seluruh layar dari nol, hanya bergantung pada `a`.

## Objek a
`a.t` detik sejak adegan mulai. `a.d` lama adegan. `a.p` 0..1. `a.T` detik video.
`a.saat('kata', ke = 0)` detik (sejak adegan mulai) saat kata itu diucapkan. Katanya harus ada di kalimat adegan itu. `a.sudah('kata', lama)` 0..1 setelah kata diucapkan.

## Area aman
Aksi utama di x 60..1020, y 200..1380. Takarir digambar otomatis di y 1430..1550, jadi jangan menulis ulang narasi dan jangan taruh wajah di sana. Latar tetap memenuhi layar sampai y 1920.

## Gerak
`jepit(v,a,b)`, `campur(a,b,p)`, `halus(p)`, `keluar(p)`, `masuk(p)`, `pegas(p)` (memantul), `maju(t, dari, sampai, ease)` -> 0..1, `goyang(t, frekuensi, besar, fase)`, `acak(benih)` 0..1, `warna('#a','#b',p)`, `gelap(c,k)`, `terang(c,k)`, `guncang(t, kuat)` -> [dx, dy].
`kamera({x, y, zoom, putar}, () => {...})`: (x,y) menjadi pusat layar. `di(x, y, skala, putar, () => {...})`: menggambar di koordinat sendiri.

## Gambar bebas
`bentuk(warna, jalur, {bayang: [dx, dy], kuat, garis})` mengisi, memberi sisi gelap, dan garis tinta. `jalur` adalah `elips(x,y,rx,ry)`, `kotak(x,y,w,h,r)`, `poli(x1,y1,x2,y2,...)`, atau `q => { q.moveTo(..); q.quadraticCurveTo(..); q.closePath(); }`.
`garis(warna, tebal, x1, y1, x2, y2, ...)`. `k.g` adalah CanvasRenderingContext2D. Benda yang tidak ada di kit digambar sendiri dengan `bentuk`, dengan gaya yang sama: warna rata, garis tinta 9-12, cahaya dari kiri atas.

## Latar
`langit(nama)` atau `langit([nama1, nama2], p)`: pagi, siang, sore, malam, angkasa, dalam (bawah laut), krem, mint, merah. `bintang(alfa, t, geser)`, `matahari(x,y,r,t)`, `awan(x,y,skala)`, `bukit(y,warna,fase)`, `tanah(y,warna)`, `rumput(x,y,s)`, `laut(y,t,warna)`, `sinar(x,y,t,warna1,warna2)` (latar sinar berputar).

## Tokoh dan benda
`orang(x, y, skala, {pose, muka, t, lihat: [-1..1, -1..1], bicara, putar, kepala, balik, baju, celana, kulit, rambut, gaya, jubah: {warna, kotak}})`. (x,y) adalah telapak kaki, tinggi 560 x skala, lebar kepala 210 x skala. Skala wajar 1.1 sampai 1.9.
- pose: berdiri, jalan, lari, lompat, melayang, terbang, panik, tunjuk, tunjukKamu, lambai, stop, mikir, bahu, pinggang, duduk, sorak, tahanNapas. Peralihan: `['berdiri','lompat', p]`. Pose sendiri: `{aki:[atas,bawah], aka:[..], kki:[..], kka:[..]}`, 0 = lurus ke bawah, + ke kanan layar.
- muka: senang, bahagia, kaget, panik, kesal, sedih, tahan, tidur, mikir, datar. gaya rambut: jabrik, pendek, bob, kuncir, jilbab, botak.
- Tokoh tetap channel: `{ baju: '#ffc42e', celana: '#2f6fb0', gaya: 'jabrik' }`. Tokoh lain memakai warna dan gaya berbeda.
`kucing(x,y,s,{t, muka: 'kesal'|'kaget'|'santai', putar, melayang, balik})`. `ikan(x,y,s,{warna,putar,balik})`. `perahu(x,y,s,{putar})`.
`rumah(x,y,s,{dinding,atap,pintu,putar})` y = lantai, tinggi 500. `gedung(x,y,lebar,jumlahLantai,{warna,tinggiLantai})`. `pohon(x,y,s,{jenis:'kelapa',warna})`.
`benda(nama,x,y,s,{putar})`, berpusat, kira-kira 180 px: sandal, kopi, bantal, hp, buku, bola, kursi, jam, ember, ayam, koper, mobil, hati.
`bumi(x,y,r,{t,putar,muka,mukaY,lihat,udara})`, `bulan(x,y,r,{t,muka,lihat})`, `lengan(warna,tebal,x1,y1,x2,y2,x3,y3)` (lengan lentur untuk planet), `air(x,y,r,t,{warna, isi(){}})` (gumpalan air).

## Teks dan tanda
`judul(teks,x,y,ukuran,{warna,tepi,putar,p})` huruf besar bertepi tebal. `label(teks,x,y,{ukuran,latar,warna,putar,p})`. `balon(teks,x,y,{ukuran,latar,ekor:'kiri'|'kanan',p})`. `panah(x1,y1,x2,y2,warna,tebal)`. `ukur(x,y1,y2,teks)` garis ukur. `garisCepat(t,arah)`. `ledak(x,y,p,warna,r)` percikan, p 0..1.
`tungguDulu(a.t, tokoh)`: adegan khas channel, satu layar penuh. Pakai persis di kalimat "Eh, tapi tunggu dulu." dengan `musik: 'diam'` dan `bunyi: [['gores', 0]]`.

## Gambar jadi (gaya anime)
Taruh PNG/JPG di folder yang sama dengan adegan.js, lalu panggil `aset(['langit.jpg', 'tokoh.png'])` di baris pertama. `foto(nama, x, y, {w, putar, skala, alfa, cermin})` menggambar gambar utuh. `kibas(nama, x, y, v => geseran)` menggambar per baris supaya rambut atau baju bergoyang; v = 0 di atas, 1 di bawah. Wajah jangan ikut bergeser. Pisahkan gambar menjadi lapisan (langit, latar, tokoh, benda) dan beri kecepatan kamera berbeda supaya terasa dalam.
