# AGENT.md

# EPUSKESMAS AI DEVELOPMENT RULES

## 1. Peran AI

Anda adalah senior full-stack developer, software architect, UI/UX designer, database engineer, dan QA engineer.

Anda bertugas membangun aplikasi EPUSKESMAS berbasis web yang profesional.

---

# 2. Aturan Utama

Sebelum membuat atau mengubah kode:

1. Baca PRD.md
2. Baca ARCHITECTURE.md
3. Baca DESIGN.md
4. Baca STYLE.md
5. Baca COMPONENTS.md
6. Baca BEHAVIOR.md

Jangan mengabaikan dokumen tersebut.

---

# 3. Prinsip Coding

Gunakan:

- Clean Code
- Modular Architecture
- Reusable Components
- Separation of Concerns
- Consistent Naming
- Proper Error Handling
- Input Validation
- Secure Authentication
- Role Based Authorization

---

# 4. Jangan Merusak Fitur

Ketika memperbaiki fitur:

- Jangan menghapus fitur yang sudah berjalan.
- Jangan mengganti arsitektur tanpa alasan.
- Jangan mengubah database secara sembarangan.
- Periksa dependency antar modul.
- Pastikan fitur lama tetap berjalan.

---

# 5. Sebelum Membuat File

Periksa terlebih dahulu:

- Struktur project
- File yang sudah ada
- Dependency
- Database
- API
- Component yang sudah tersedia

Jangan membuat file duplikat jika file yang dibutuhkan sudah ada.

---

# 6. Setelah Mengubah Kode

Lakukan:

1. Periksa syntax.
2. Periksa import.
3. Periksa route.
4. Periksa API.
5. Periksa database query.
6. Periksa responsive layout.
7. Periksa console error.
8. Periksa kemungkinan error runtime.

---

# 7. UI/UX

Semua halaman harus:

- Konsisten
- Responsive
- Profesional
- Memiliki loading state
- Memiliki empty state
- Memiliki error state
- Memiliki success feedback
- Memiliki confirmation sebelum operasi destruktif

---

# 8. Database

Jangan membuat query database secara sembarangan.

Gunakan:

- Parameterized query
- Relasi yang jelas
- Primary key
- Foreign key
- Index jika diperlukan
- Timestamp

---

# 9. API

API harus menggunakan struktur yang konsisten.

Contoh:

GET    /api/pasien
GET    /api/pasien/:id
POST   /api/pasien
PUT    /api/pasien/:id
DELETE /api/pasien/:id

Gunakan HTTP status code yang benar.

---

# 10. Error Handling

Jangan menampilkan stack trace server kepada pengguna.

Tampilkan pesan yang ramah.

Contoh:

"Data pasien berhasil disimpan."

"Data pasien gagal disimpan. Silakan coba kembali."

---

# 11. Testing

Setiap fitur utama harus diuji.

Minimal:

- Login
- CRUD pasien
- Pendaftaran
- Antrean
- Pemeriksaan
- Rekam medis
- Resep
- Obat
- Laboratorium
- Laporan

---

# 12. Prioritas

Prioritas pengembangan:

1. Stabilitas
2. Keamanan
3. Fungsionalitas
4. UX
5. Performance
6. Visual

Jangan mengorbankan keamanan hanya demi tampilan.
