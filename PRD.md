# PRD - EPUSKESMAS

## 1. Nama Produk

EPUSKESMAS - Sistem Informasi Pelayanan Puskesmas Berbasis Web

EPUSKESMAS adalah aplikasi web profesional untuk membantu Puskesmas mengelola pelayanan pasien, pendaftaran, antrean, pemeriksaan, rekam medis, obat, laboratorium, laporan, dan administrasi.

Aplikasi harus memiliki tampilan modern, profesional, mudah digunakan, responsif, dan cocok digunakan oleh petugas Puskesmas.

---

# 2. Tujuan Aplikasi

Tujuan utama EPUSKESMAS:

1. Digitalisasi pelayanan Puskesmas.
2. Mempermudah proses pendaftaran pasien.
3. Mengelola data pasien secara terpusat.
4. Mengelola antrean pelayanan.
5. Membantu tenaga medis mencatat pemeriksaan.
6. Mengelola rekam medis pasien.
7. Mengelola obat dan stok obat.
8. Mengelola pemeriksaan laboratorium.
9. Menyediakan laporan pelayanan.
10. Menyediakan dashboard informasi secara real-time.
11. Mengurangi pencatatan manual.
12. Meningkatkan efisiensi pelayanan Puskesmas.

---

# 3. Pengguna Sistem

Sistem memiliki beberapa role:

## Admin

Hak akses:

- Dashboard
- Data pasien
- Data pengguna
- Data dokter/tenaga medis
- Data poli
- Data obat
- Data laboratorium
- Laporan
- Pengaturan sistem

## Petugas Pendaftaran

Hak akses:

- Dashboard
- Pendaftaran pasien
- Data pasien
- Antrean
- Kunjungan pasien

## Dokter

Hak akses:

- Dashboard
- Antrean pasien
- Pemeriksaan pasien
- Rekam medis
- Diagnosis
- Tindakan
- Resep
- Riwayat pasien

## Perawat

Hak akses:

- Dashboard
- Antrean
- Pemeriksaan awal
- Tanda vital
- Data pasien

## Apoteker

Hak akses:

- Dashboard
- Resep
- Obat
- Stok obat
- Pengeluaran obat
- Laporan obat

## Petugas Laboratorium

Hak akses:

- Dashboard
- Permintaan pemeriksaan
- Pemeriksaan laboratorium
- Hasil laboratorium
- Riwayat pemeriksaan

## Kepala Puskesmas

Hak akses:

- Dashboard
- Statistik
- Laporan
- Data pelayanan
- Data penyakit
- Data obat
- Monitoring kinerja

---

# 4. Modul Utama

Aplikasi minimal memiliki modul:

1. Login
2. Dashboard
3. Pendaftaran
4. Data Pasien
5. Antrean
6. Poli
7. Pemeriksaan
8. Rekam Medis
9. Diagnosis
10. Tindakan
11. Resep
12. Apotek
13. Obat
14. Laboratorium
15. Tenaga Medis
16. Pengguna
17. Laporan
18. Pengaturan

---

# 5. Login

Halaman login harus memiliki:

- Logo Puskesmas
- Nama EPUSKESMAS
- Username
- Password
- Tombol Login
- Opsi tampilkan/sembunyikan password
- Pesan error login
- Loading saat proses login

Login harus menggunakan sistem autentikasi yang aman.

Password tidak boleh disimpan dalam bentuk plaintext.

---

# 6. Dashboard

Dashboard menampilkan:

- Total pasien hari ini
- Total kunjungan hari ini
- Pasien menunggu
- Pasien sedang diperiksa
- Total dokter/tenaga medis
- Total obat
- Obat hampir habis
- Pemeriksaan laboratorium
- Grafik kunjungan pasien
- Grafik pasien berdasarkan poli
- Statistik jenis kelamin
- Statistik kelompok umur
- Aktivitas terbaru

Gunakan card statistik yang profesional.

Dashboard harus mudah dipahami oleh pengguna.

---

# 7. Pendaftaran Pasien

Fitur:

- Pasien lama
- Pasien baru
- Pencarian pasien
- Nomor rekam medis
- NIK
- Nama pasien
- Tempat lahir
- Tanggal lahir
- Jenis kelamin
- Alamat
- Nomor telepon
- Nama kepala keluarga
- Jenis pembayaran
- Poli tujuan

Setelah pendaftaran berhasil:

- Buat nomor antrean
- Tampilkan nomor antrean
- Simpan data kunjungan

---

# 8. Data Pasien

Tabel pasien memiliki:

- No
- Nomor RM
- NIK
- Nama
- Jenis Kelamin
- Tanggal Lahir
- Umur
- Alamat
- Telepon
- Status
- Aksi

Fitur:

- Tambah pasien
- Edit pasien
- Detail pasien
- Hapus pasien
- Cari pasien
- Filter
- Pagination

Halaman detail pasien menampilkan:

- Identitas pasien
- Riwayat kunjungan
- Riwayat diagnosis
- Riwayat tindakan
- Riwayat resep
- Riwayat obat
- Riwayat laboratorium
- Rekam medis

---

# 9. Antrean

Sistem antrean harus memiliki:

- Nomor antrean
- Nama pasien
- Poli
- Dokter
- Status
- Waktu pendaftaran

Status:

- Menunggu
- Dipanggil
- Sedang diperiksa
- Selesai
- Batal

Petugas dapat memanggil antrean berikutnya.

Sediakan tampilan antrean yang jelas.

---

# 10. Pemeriksaan

Dokter/perawat dapat melakukan:

- Pemeriksaan awal
- Berat badan
- Tinggi badan
- Tekanan darah
- Suhu tubuh
- Nadi
- Respirasi
- Keluhan utama
- Riwayat penyakit
- Pemeriksaan fisik
- Diagnosis
- Tindakan
- Catatan dokter

---

# 11. Rekam Medis

Setiap pasien memiliki rekam medis elektronik.

Data rekam medis:

- Tanggal kunjungan
- Poli
- Dokter
- Keluhan
- Pemeriksaan
- Diagnosis
- Tindakan
- Resep
- Laboratorium
- Catatan

Riwayat harus dapat ditampilkan secara kronologis.

---

# 12. Diagnosis

Sediakan:

- Pencarian diagnosis
- Kode diagnosis
- Nama diagnosis
- Diagnosis utama
- Diagnosis tambahan

Gunakan struktur data yang mudah dikembangkan untuk standar kode diagnosis.

---

# 13. Resep

Dokter dapat membuat resep:

- Nama obat
- Dosis
- Jumlah
- Satuan
- Frekuensi
- Aturan penggunaan
- Catatan

Resep dikirim ke modul apotek.

---

# 14. Apotek

Fitur:

- Daftar resep masuk
- Detail resep
- Verifikasi resep
- Pengeluaran obat
- Stok obat
- Riwayat obat keluar
- Obat hampir habis
- Obat kedaluwarsa

Stok obat harus diperbarui setelah transaksi obat.

---

# 15. Laboratorium

Fitur:

- Permintaan pemeriksaan
- Daftar pemeriksaan
- Status pemeriksaan
- Input hasil
- Catatan laboratorium
- Riwayat pemeriksaan

Status:

- Menunggu
- Diproses
- Selesai

---

# 16. Tenaga Medis

Data:

- ID
- Nama
- NIP
- Jabatan
- Profesi
- Poli
- Nomor SIP jika diperlukan
- Status

---

# 17. Poli

Contoh:

- Poli Umum
- Poli Gigi
- Poli KIA
- Poli Anak
- Poli Lansia
- Poli Imunisasi
- Poli KB
- Laboratorium
- Apotek

Admin dapat menambah dan mengubah poli.

---

# 18. Laporan

Sediakan laporan:

- Laporan kunjungan
- Laporan pasien
- Laporan berdasarkan poli
- Laporan diagnosis
- Laporan tindakan
- Laporan obat
- Laporan laboratorium
- Laporan tenaga medis

Sediakan filter:

- Hari
- Minggu
- Bulan
- Tahun
- Custom tanggal

Sediakan:

- Print
- Export PDF
- Export Excel jika diperlukan

---

# 19. Pengguna

Admin dapat:

- Tambah user
- Edit user
- Nonaktifkan user
- Reset password
- Mengatur role

Role harus menentukan menu dan fitur yang dapat diakses.

---

# 20. Notifikasi

Sistem dapat menampilkan:

- Pasien baru
- Antrean baru
- Antrean dipanggil
- Resep baru
- Obat hampir habis
- Permintaan laboratorium

---

# 21. Pencarian

Sediakan pencarian global atau pencarian per modul.

Pencarian pasien harus dapat berdasarkan:

- Nomor RM
- NIK
- Nama
- Nomor telepon

---

# 22. Responsiveness

Aplikasi harus berjalan baik pada:

- Desktop
- Laptop
- Tablet
- Smartphone

Prioritaskan desktop karena aplikasi digunakan oleh petugas Puskesmas, tetapi tetap responsive.

---

# 23. Keamanan

Implementasikan:

- Authentication
- Authorization berdasarkan role
- Password hashing
- Session/JWT yang aman
- Validasi input
- Sanitasi input
- Proteksi endpoint
- Error handling
- Audit log jika diperlukan

Jangan menyimpan password plaintext.

Jangan menampilkan data sensitif pada console browser.

---

# 24. Prinsip Pengembangan

Aplikasi harus:

- Modular
- Maintainable
- Scalable
- Responsive
- Accessible
- Aman
- Mudah digunakan
- Memiliki struktur kode yang jelas

Jangan membuat kode besar dalam satu file jika dapat dipisahkan menjadi module.

---

# 25. Target Hasil

Hasil akhir harus terlihat seperti aplikasi enterprise/professional healthcare dashboard.

UI harus:

- Modern
- Bersih
- Profesional
- Tidak terlalu ramai
- Mudah dipahami
- Konsisten

Jangan membuat desain seperti website template sederhana.
