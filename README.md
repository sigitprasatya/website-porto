# Portofolio Veyra

Ini draf lokal untuk jasa produksi video AI dengan target brand dan agensi internasional. Nama Veyra, alamat kontak, dan ketiga proyek masih contoh. Film pendeknya memadukan gambar AI, animasi abstrak, dan musik instrumental. Setiap karya ditandai sebagai konsep studio.

## Membuka dan mengedit

- Buka `index.html` di Chrome. Simpan folder `assets` di samping file tersebut.
- Untuk mengedit, buka folder proyek di VS Code. Tekan **F5** dan pilih **Preview portfolio in Chrome**. Setelah menyimpan perubahan, muat ulang browser.
- Buka panel Codex melalui **Ctrl + Shift + P** lalu pilih **Codex: Open Codex Sidebar**. Tulis perintah di panel itu. Debug Console menampilkan hasil debugging.
- Kalau muncul Restricted Mode, periksa berkasnya dan percayai hanya folder yang kamu kenal. Situs tetap dapat dibuka langsung dari File Explorer.

## Mengubah video hero

Buka `index.html` lalu cari `class="slides"`. Ubah `src` pada masing-masing tag `<video>` atau ganti file `assets/hero-sirocco.mp4`, `assets/hero-orris.mp4`, dan `assets/hero-solace.mp4`. Gunakan MP4 H.264 horizontal tanpa judul. Gambar pada `data-fallback` hanya dipakai jika video tidak bisa diputar.

Simpan perubahan dengan Ctrl + S dan muat ulang tab browser yang membuka folder yang sama. Di `studio.js`, ubah `slideDelay` untuk mengatur waktu berpindah. Nilai `3000` berarti 3 detik dan `6000` berarti 6 detik. Pilih durasi video yang sedikit lebih panjang daripada jeda tersebut supaya adegan tetap bergerak saat transisi.

Video latar diputar tanpa suara. Tombol titik, tombol panah pada keyboard saat titik dipilih, serta geser dengan jari atau mouse juga bisa memindahkan slide. Video di bagian Selected work memakai file terpisah.

## Menyiapkan versi untuk klien

1. Ubah `name` dan `email` di awal `studio.js`. Saat alamat masih berakhiran `.example`, tombol **Download brief** hanya menyimpan file teks di perangkat pengunjung. Alamat asli mengubah tombol menjadi **Create email draft**. Pengunjung perlu menekan Kirim di aplikasi email mereka sendiri.
2. Sesuaikan nama dan deskripsi cadangan di `index.html`, termasuk judul halaman, nama studio, email, dan teks alternatif. Ganti ikon di `assets/mark.svg` dan simbol `mark` di `index.html` bila sudah ada logo.
3. Ganti gambar dan klip di `assets/`. Gunakan WebP dan MP4 H.264 berformat 16:9. File `sirocco`, `orris`, dan `solace` merupakan tiga karya contoh. Ganti juga `showreel.mp4` jika mengubah isinya. Perbarui nama, label, durasi, dan detail proyek di `index.html` dan `studio.js`. Gunakan materi yang kamu punya izin untuk tampilkan.
4. Sesuaikan daftar layanan dan proses di `index.html` dengan yang benar-benar kamu tawarkan. Ubah warna dan jarak di `style.css`.
5. Cek pemutaran video, tampilan HP, dan alamat tujuan draf email sebelum menerbitkan situs. File publik yang diperlukan hanya `index.html`, `style.css`, `studio.js`, dan folder `assets`. Belum ada hosting, pelacak, basis data, atau server pengiriman email.

## Contoh perintah untuk Codex di VS Code

> Pelajari file website ini. Pertahankan gaya sinematik, sederhana, dan elegan. Ubah nama Veyra menjadi [nama studio] dan alamat kontak menjadi [email bisnis] di semua bagian yang tampil. Pertahankan bahasa Inggris untuk audiens B2B internasional. Tes ulang tampilan HP dan desktop, pemutar video, serta draf email tanpa mengirim pesan.

> Ganti proyek Orris dengan video dan gambar baru yang saya tambahkan ke folder assets. Sesuaikan judul, teks alternatif, deskripsi, dan durasi. Biarkan karya lain tetap berlabel konsep studio. Beri tahu saya bila showreel masih memuat cuplikan lama.

## Referensi

[Konfigurasi browser di VS Code](https://code.visualstudio.com/docs/nodejs/browser-debugging) · [Panduan ekstensi Codex](https://developers.openai.com/codex/ide/) · [Workspace Trust](https://code.visualstudio.com/docs/editing/workspaces/workspace-trust)

