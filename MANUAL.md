# Manual Pengguna Arca

**Arca** adalah aplikasi catatan kas kelas offline-first. Seluruh data tersimpan lokal di browser (IndexedDB).

## 1. Mengelola Data Mahasiswa

- **Tambah Mahasiswa:** Klik **Tambah Mahasiswa**, isi **NIM** (wajib angka tepat 12 digit), **Nama Lengkap**, dan **Kontak** (HP Indonesia `08`/`+628` atau email), lalu klik **Simpan Mahasiswa**.
- **Ubah Data:** Klik ikon pensil pada baris mahasiswa.
- **Hapus Mahasiswa:** Klik ikon tempat sampah, lalu konfirmasi pada dialog. Menghapus mahasiswa ikut menghapus seluruh catatan kas miliknya.

## 2. Mengelola Sub-Data Kas

- **Buka/Tutup Detail:** Klik baris mahasiswa (atau **Buka Semua** / **Tutup Semua**) untuk melihat daftar setoran kas.
- **Catat Kas:** Klik **Catat Kas**, isi **Nama Kas**, ketik **Nominal (Rp)** (otomatis terformat ribuan), pilih **Tanggal Setoran** lewat pemilih kalender, lalu klik **Simpan Kas**.
- **Ubah / Hapus Kas:** Gunakan ikon pensil atau tempat sampah di baris kas terkait.

## 3. Pencarian, Filter & Pengurutan

- **Mahasiswa:** Gunakan kolom cari (NIM, nama, kontak, atau nama kas), filter status (**Semua**, **Sudah Menyetor**, **Belum Menyetor**), serta urutkan berdasarkan nama, NIM, total kas, atau jumlah setoran.
- **Sub-Data Kas:** Di dalam panel detail mahasiswa, cari nama/tanggal kas, filter rentang nominal, atau urutkan berdasarkan tanggal, nominal, maupun nama kas.

## 4. Saldo, Privasi & Riwayat Transaksi

- **Informasi Saldo:** Menampilkan total pemasukan kas, rasio mahasiswa yang sudah menyetor, total catatan kas, dan rata-rata per mahasiswa.
- **Privasi Angka:** Klik **Privasi Angka** di header untuk menyamarkan seluruh nominal menjadi `Rp ••••••`. Klik **Tampilkan Angka** untuk mengembalikannya.
- **Riwayat Transaksi:** Memuat log kronologis seluruh perubahan data mahasiswa, kas masuk, dan impor; dapat dicari serta difilter per jenis aktivitas.

## 5. Ekspor, Impor & Hapus Storage

- **Ekspor JSON:** Mengunduh cadangan data penuh dalam format JSON terkompresi (`arca-kas-<timestamp>.json`).
- **Laporan CSV:** Mengunduh rekap kas dengan pemisah semicolon `;` (`arca-laporan-kas-<timestamp>.csv`) yang siap dibuka di Excel.
- **Impor JSON:** Pilih file `.json` cadangan. Sistem memvalidasi isi terlebih dahulu, lalu menawarkan mode **Gabung Berdasarkan NIM** atau **Timpa Semua Data**.
- **Hapus Semua Data:** Klik **Hapus Semua** di header (atau **Hapus Semua Data** di menu mobile), lalu konfirmasi untuk mengosongkan seluruh data di penyimpanan lokal.
