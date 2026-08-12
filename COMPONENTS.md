# COMPONENTS.md

# EPUSKESMAS COMPONENT LIBRARY

## 1. Layout Components

Buat komponen:

- AppLayout
- Sidebar
- Topbar
- PageHeader
- Breadcrumb
- UserMenu

---

# 2. Dashboard Components

- StatisticCard
- ChartCard
- ActivityCard
- QuickAction
- AppointmentCard
- QueueCard

---

# 3. Data Components

- DataTable
- SearchInput
- FilterDropdown
- Pagination
- SortButton
- EmptyState
- LoadingState

---

# 4. Form Components

- TextInput
- NumberInput
- DateInput
- SelectInput
- SearchSelect
- Textarea
- Checkbox
- Radio
- Switch
- FileUpload

---

# 5. Feedback Components

- Toast
- Alert
- ConfirmDialog
- Modal
- LoadingSpinner
- Skeleton

---

# 6. Healthcare Components

- PatientCard
- PatientProfile
- MedicalHistory
- VitalSigns
- DiagnosisList
- PrescriptionCard
- MedicineCard
- QueueCard
- LaboratoryResult
- DoctorCard

---

# 7. Navigation

Sidebar:

Dashboard
Pendaftaran
Pasien
Antrean
Pemeriksaan
Rekam Medis
Resep
Apotek
Laboratorium
Laporan
Pengguna
Pengaturan

---

# 8. Patient Components

PatientTable

Columns:

- No
- RM
- NIK
- Nama
- Gender
- Umur
- Alamat
- Telepon
- Status
- Action

PatientForm:

- NIK
- Nama
- Tempat lahir
- Tanggal lahir
- Gender
- Alamat
- Telepon
- Pekerjaan
- Status pernikahan

---

# 9. Queue Components

QueueDisplay:

- Nomor antrean
- Pasien
- Poli
- Dokter
- Status

Actions:

- Panggil
- Lewati
- Selesai
- Batal

---

# 10. Medical Components

VitalSigns:

- Tekanan darah
- Suhu
- Nadi
- Respirasi
- Berat badan
- Tinggi badan

Diagnosis:

- Diagnosis
- Kode
- Tipe

Treatment:

- Tindakan
- Catatan

---

# 11. Pharmacy Components

MedicineTable:

- Kode obat
- Nama obat
- Satuan
- Stok
- Minimum stok
- Status

Prescription:

- Obat
- Dosis
- Jumlah
- Aturan pakai

---

# 12. Laboratory Components

LaboratoryRequest:

- Pasien
- Dokter
- Jenis pemeriksaan
- Prioritas
- Status

LaboratoryResult:

- Pemeriksaan
- Hasil
- Nilai normal
- Satuan
- Catatan

---

# 13. Component Rules

Semua component harus:

- Reusable
- Responsive
- Accessible
- Consistent
- Memiliki loading state jika diperlukan
- Memiliki error state jika diperlukan

Jangan membuat component yang hanya digunakan sekali jika component tersebut dapat dibuat reusable.
