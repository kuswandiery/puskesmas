# DESIGN.md

# EPUSKESMAS UI/UX DESIGN

## 1. Design Direction

EPUSKESMAS harus memiliki desain:

- Modern
- Professional
- Clean
- Minimal
- Healthcare
- Enterprise
- Friendly
- Trustworthy

Hindari desain yang terlalu ramai.

---

# 2. Layout

Gunakan layout dashboard:

┌──────────────────────────────────────────────┐
│ TOPBAR                                       │
├───────────────┬──────────────────────────────┤
│               │                              │
│ SIDEBAR       │ MAIN CONTENT                 │
│               │                              │
│ Dashboard     │                              │
│ Pendaftaran   │                              │
│ Pasien        │                              │
│ Antrean       │                              │
│ Pemeriksaan   │                              │
│ Rekam Medis   │                              │
│ Apotek        │                              │
│ Laboratorium  │                              │
│ Laporan       │                              │
│               │                              │
└───────────────┴──────────────────────────────┘

---

# 3. Sidebar

Sidebar memiliki:

- Logo
- Nama EPUSKESMAS
- Menu utama
- Icon
- Active state
- Collapse support
- User profile

Menu:

Dashboard

Pelayanan
- Pendaftaran
- Antrean
- Kunjungan
- Pemeriksaan

Data
- Pasien
- Tenaga Medis
- Poli

Medis
- Rekam Medis
- Diagnosis
- Tindakan
- Resep

Farmasi
- Obat
- Stok
- Resep Masuk

Laboratorium
- Pemeriksaan
- Hasil

Laporan
- Laporan Kunjungan
- Laporan Penyakit
- Laporan Obat

Administrasi
- Pengguna
- Pengaturan

---

# 4. Dashboard

Gunakan:

- Statistic cards
- Charts
- Tables
- Recent activity
- Quick actions

Card harus memiliki:

- Icon
- Label
- Value
- Optional trend

---

# 5. Table

Table harus memiliki:

- Header yang jelas
- Search
- Filter
- Pagination
- Sort jika diperlukan
- Action buttons
- Empty state

Gunakan row hover.

---

# 6. Form

Form harus:

- Memiliki label
- Placeholder
- Validation
- Required indicator
- Error message
- Helper text jika diperlukan

Jangan membuat form terlalu padat.

---

# 7. Modal

Modal digunakan untuk:

- Tambah data
- Edit data
- Konfirmasi
- Detail sederhana

Untuk data kompleks gunakan halaman detail.

---

# 8. Patient Detail

Halaman pasien harus terlihat seperti medical profile.

Bagian:

- Patient header
- Identitas
- Statistik kunjungan
- Riwayat medis
- Timeline kunjungan
- Resep
- Laboratorium

---

# 9. Responsive

Desktop:

Sidebar penuh.

Tablet:

Sidebar dapat collapse.

Mobile:

Sidebar menjadi drawer.

Table harus dapat di-scroll secara horizontal jika diperlukan.

---

# 10. Accessibility

Gunakan:

- Label form
- Keyboard navigation
- Focus state
- Kontras warna yang baik
- Icon tidak boleh menjadi satu-satunya indikator informasi

---

# 11. Empty State

Jika tidak ada data tampilkan:

Icon

"Belum ada data"

"Data akan muncul setelah tersedia."

Berikan tombol action jika relevan.

---

# 12. Loading State

Gunakan:

- Skeleton
- Spinner
- Disabled button

Hindari halaman terlihat freeze ketika loading.
