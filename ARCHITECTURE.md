# ARCHITECTURE.md

# ARSITEKTUR EPUSKESMAS

## 1. Prinsip

EPUSKESMAS menggunakan arsitektur modular.

Pisahkan:

- Frontend
- Backend
- Database
- Authentication
- API
- Components
- Services
- Utilities

---

# 2. Struktur Project

Gunakan struktur yang terorganisir.

Contoh:

src/
├── components/
├── pages/
├── layouts/
├── services/
├── hooks/
├── utils/
├── types/
└── assets/

server/
├── controllers/
├── routes/
├── models/
├── middleware/
├── services/
├── utils/
└── config/

database/
├── migrations/
└── seeds/

---

# 3. Frontend

Frontend bertanggung jawab untuk:

- UI
- Form
- Table
- Dashboard
- Navigation
- State management
- API communication
- Validation feedback

---

# 4. Backend

Backend bertanggung jawab untuk:

- Authentication
- Authorization
- Business logic
- API
- Database
- Validation
- Error handling

---

# 5. Database

Gunakan relational database.

Database harus mendukung:

- pasien
- kunjungan
- antrean
- tenaga medis
- poli
- pemeriksaan
- diagnosis
- tindakan
- resep
- obat
- stok obat
- laboratorium
- users
- roles
- audit logs

---

# 6. Relasi Utama

Pasien
|
├── Kunjungan
│   ├── Pemeriksaan
│   ├── Diagnosis
│   ├── Tindakan
│   ├── Resep
│   └── Laboratorium
│
└── Riwayat Medis

Dokter
|
└── Kunjungan

Poli
|
└── Kunjungan

Resep
|
└── Detail Resep
      |
      └── Obat

Obat
|
└── Stok

---

# 7. API Architecture

Gunakan REST API.

Contoh:

/api/auth
/api/dashboard
/api/pasien
/api/kunjungan
/api/antrean
/api/poli
/api/dokter
/api/pemeriksaan
/api/diagnosis
/api/tindakan
/api/resep
/api/obat
/api/laboratorium
/api/laporan
/api/users

---

# 8. Authentication

Semua endpoint yang membutuhkan autentikasi harus dilindungi middleware.

Authorization berdasarkan role.

Contoh:

ADMIN
PETUGAS
DOKTER
PERAWAT
APOTEKER
LABORATORIUM
KEPALA_PUSKESMAS

---

# 9. Database Rules

Gunakan:

- Primary key
- Foreign key
- Unique constraint
- NOT NULL jika diperlukan
- Index
- CreatedAt
- UpdatedAt

Jangan menyimpan data yang sama berulang kali jika dapat menggunakan relasi.

---

# 10. Scalability

Arsitektur harus memungkinkan penambahan:

- Mobile app
- Public patient portal
- WhatsApp notification
- Online appointment
- BPJS integration
- External health service integration

Integrasi tersebut jangan dibuat hard-coded.

---

# 11. Environment

Gunakan environment variables untuk:

- Database URL
- Database password
- JWT secret
- Session secret
- API key
- Application configuration

Jangan menulis credential secara langsung di source code.
