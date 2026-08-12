# BEHAVIOR.md

# EPUSKESMAS APPLICATION BEHAVIOR

## 1. Login

User membuka aplikasi.

Jika belum login:

Redirect ke:

/login

Setelah login berhasil:

Redirect ke:

/dashboard

Jika login gagal:

Tampilkan pesan error.

---

# 2. Logout

Ketika user menekan logout:

1. Tampilkan konfirmasi.
2. Hapus session/token.
3. Redirect ke login.

---

# 3. Dashboard

Ketika dashboard dibuka:

1. Ambil statistik.
2. Tampilkan statistic cards.
3. Ambil data grafik.
4. Tampilkan aktivitas terbaru.
5. Tampilkan antrean aktif.

Loading harus ditampilkan selama data sedang diambil.

---

# 4. Pasien

Klik "Tambah Pasien":

Buka form pasien.

Klik "Simpan":

1. Validasi form.
2. Kirim data ke API.
3. Jika sukses:
   - Tampilkan toast.
   - Tutup modal/form.
   - Refresh data.
4. Jika gagal:
   - Tampilkan error.

---

# 5. Edit Pasien

Klik Edit:

1. Ambil data pasien.
2. Isi form.
3. User mengubah data.
4. Klik simpan.
5. Update database.
6. Refresh tabel.

---

# 6. Hapus Pasien

Klik hapus:

Tampilkan confirmation dialog.

Contoh:

"Apakah Anda yakin ingin menghapus data pasien ini?"

Jika ya:

- Kirim request delete.
- Refresh tabel.
- Tampilkan toast.

Jangan menghapus data secara permanen jika data tersebut memiliki rekam medis yang sudah digunakan, kecuali ada mekanisme yang sesuai.

---

# 7. Pendaftaran

Petugas mencari pasien.

Jika pasien ditemukan:

Tampilkan data pasien.

Jika pasien belum ada:

Berikan opsi:

"Daftarkan Pasien Baru"

Setelah pasien dipilih:

1. Pilih poli.
2. Pilih jenis pembayaran.
3. Buat kunjungan.
4. Buat nomor antrean.
5. Tampilkan nomor antrean.

---

# 8. Antrean

Antrean memiliki status:

MENUNGGU

DIPANGGIL

DIPERIKSA

SELESAI

BATAL

Ketika tombol "Panggil" ditekan:

Status berubah menjadi DIPANGGIL.

Ketika pasien masuk pemeriksaan:

Status menjadi DIPERIKSA.

Setelah pemeriksaan selesai:

Status menjadi SELESAI.

---

# 9. Pemeriksaan

Dokter membuka pasien dari antrean.

Sistem menampilkan:

- Identitas pasien
- Riwayat medis
- Vital signs
- Keluhan
- Pemeriksaan
- Diagnosis
- Tindakan
- Resep
- Laboratorium

Dokter menyimpan pemeriksaan.

Sistem membuat record rekam medis.

---

# 10. Resep

Dokter membuat resep.

Setelah disimpan:

Resep masuk ke antrean apotek.

Apoteker dapat:

- Melihat resep.
- Memverifikasi.
- Menyiapkan obat.
- Mengurangi stok.
- Menandai resep selesai.

---

# 11. Obat

Ketika obat keluar:

Stok otomatis berkurang.

Jika stok <= minimum:

Tampilkan peringatan:

"Stok obat menipis."

---

# 12. Laboratorium

Dokter membuat permintaan laboratorium.

Status:

MENUNGGU

DIPROSES

SELESAI

Petugas lab menginput hasil.

Hasil tersedia di rekam medis pasien.

---

# 13. Search

Search harus memiliki debounce jika menggunakan pencarian API.

Jangan melakukan request API pada setiap karakter tanpa kontrol.

---

# 14. Form Validation

Validasi:

- Required field
- Format NIK
- Format nomor telepon
- Tanggal
- Angka
- Email jika diperlukan

Pesan harus jelas.

---

# 15. Loading

Ketika API sedang diproses:

- Disable tombol submit.
- Tampilkan spinner.
- Hindari double submit.

---

# 16. Error

Jika server error:

Tampilkan:

"Terjadi kesalahan pada server. Silakan coba lagi."

Jangan menampilkan informasi teknis sensitif.

---

# 17. Permission

Menu yang tidak boleh diakses role tertentu harus:

- Tidak ditampilkan jika memungkinkan.
- Tetap dilindungi di backend.

Jangan hanya mengandalkan hide menu di frontend.

---

# 18. Session

Jika session expired:

Redirect ke login.

Tampilkan pesan:

"Session Anda telah berakhir. Silakan login kembali."

---

# 19. Confirmation

Operasi destruktif harus memiliki confirmation:

- Hapus
- Nonaktifkan
- Batalkan transaksi

---

# 20. Success Feedback

Setiap operasi berhasil harus memberikan feedback.

Contoh:

"Pasien berhasil ditambahkan."

"Data pemeriksaan berhasil disimpan."

"Resep berhasil dibuat."

"Obat berhasil dikeluarkan."
