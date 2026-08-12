-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'PETUGAS', 'DOKTER', 'PERAWAT', 'APOTEKER', 'LABORATORIUM', 'KEPALA_PUSKESMAS');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('AKTIF', 'NONAKTIF');

-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('LAKI_LAKI', 'PEREMPUAN');

-- CreateEnum
CREATE TYPE "StatusPasien" AS ENUM ('AKTIF', 'NONAKTIF');

-- CreateEnum
CREATE TYPE "StatusAntrean" AS ENUM ('MENUNGGU', 'DIPANGGIL', 'DIPERIKSA', 'SELESAI', 'BATAL');

-- CreateEnum
CREATE TYPE "JenisPembayaran" AS ENUM ('UMUM', 'BPJS', 'GRATIS');

-- CreateEnum
CREATE TYPE "StatusResep" AS ENUM ('MENUNGGU', 'DIPROSES', 'SELESAI', 'DIBATALKAN');

-- CreateEnum
CREATE TYPE "StatusLab" AS ENUM ('MENUNGGU', 'DIPROSES', 'SELESAI');

-- CreateEnum
CREATE TYPE "PrioritasLab" AS ENUM ('NORMAL', 'URGENT', 'CEPAT');

-- CreateEnum
CREATE TYPE "StatusTenagaMedis" AS ENUM ('AKTIF', 'NONAKTIF');

-- CreateEnum
CREATE TYPE "StatusObat" AS ENUM ('AKTIF', 'NONAKTIF');

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "email" TEXT,
    "passwordHash" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "status" "UserStatus" NOT NULL DEFAULT 'AKTIF',
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Poli" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "kode" TEXT NOT NULL,
    "deskripsi" TEXT,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Poli_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TenagaMedis" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER,
    "nama" TEXT NOT NULL,
    "nip" TEXT,
    "jabatan" TEXT,
    "profesi" TEXT,
    "poliId" INTEGER,
    "nomorSip" TEXT,
    "status" "StatusTenagaMedis" NOT NULL DEFAULT 'AKTIF',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TenagaMedis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pasien" (
    "id" SERIAL NOT NULL,
    "noRm" TEXT NOT NULL,
    "nik" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "tempatLahir" TEXT,
    "tanggalLahir" TIMESTAMP(3),
    "gender" "Gender" NOT NULL,
    "alamat" TEXT,
    "telepon" TEXT,
    "pekerjaan" TEXT,
    "statusPerkawinan" TEXT,
    "namaKepalaKeluarga" TEXT,
    "status" "StatusPasien" NOT NULL DEFAULT 'AKTIF',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Pasien_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Kunjungan" (
    "id" SERIAL NOT NULL,
    "pasienId" INTEGER NOT NULL,
    "poliId" INTEGER NOT NULL,
    "dokterId" INTEGER,
    "jenisPembayaran" "JenisPembayaran" NOT NULL DEFAULT 'UMUM',
    "status" TEXT NOT NULL DEFAULT 'AKTIF',
    "tanggal" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Kunjungan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Antrean" (
    "id" SERIAL NOT NULL,
    "kunjunganId" INTEGER NOT NULL,
    "nomor" INTEGER NOT NULL,
    "poliId" INTEGER NOT NULL,
    "status" "StatusAntrean" NOT NULL DEFAULT 'MENUNGGU',
    "waktuPanggil" TIMESTAMP(3),
    "waktuMulai" TIMESTAMP(3),
    "waktuSelesai" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Antrean_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pemeriksaan" (
    "id" SERIAL NOT NULL,
    "kunjunganId" INTEGER NOT NULL,
    "perawatId" INTEGER,
    "dokterId" INTEGER,
    "keluhan" TEXT,
    "riwayatPenyakit" TEXT,
    "pemeriksaanFisik" TEXT,
    "catatanDokter" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Pemeriksaan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TandaVital" (
    "id" SERIAL NOT NULL,
    "pemeriksaanId" INTEGER NOT NULL,
    "tekananDarah" TEXT,
    "suhu" DOUBLE PRECISION,
    "nadi" INTEGER,
    "respirasi" INTEGER,
    "beratBadan" DOUBLE PRECISION,
    "tinggiBadan" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TandaVital_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Diagnosis" (
    "id" SERIAL NOT NULL,
    "kode" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "tipe" TEXT DEFAULT 'PRIMER',
    "status" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Diagnosis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DiagnosisKunjungan" (
    "id" SERIAL NOT NULL,
    "kunjunganId" INTEGER NOT NULL,
    "diagnosisId" INTEGER NOT NULL,
    "utama" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DiagnosisKunjungan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tindakan" (
    "id" SERIAL NOT NULL,
    "kode" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "tarif" DECIMAL(12,2),
    "status" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Tindakan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TindakanKunjungan" (
    "id" SERIAL NOT NULL,
    "kunjunganId" INTEGER NOT NULL,
    "tindakanId" INTEGER NOT NULL,
    "catatan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TindakanKunjungan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Obat" (
    "id" SERIAL NOT NULL,
    "kode" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "satuan" TEXT,
    "stok" INTEGER NOT NULL DEFAULT 0,
    "stokMinimum" INTEGER NOT NULL DEFAULT 0,
    "expiredAt" TIMESTAMP(3),
    "status" "StatusObat" NOT NULL DEFAULT 'AKTIF',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Obat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Resep" (
    "id" SERIAL NOT NULL,
    "kunjunganId" INTEGER NOT NULL,
    "dokterId" INTEGER,
    "status" "StatusResep" NOT NULL DEFAULT 'MENUNGGU',
    "catatan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Resep_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DetailResep" (
    "id" SERIAL NOT NULL,
    "resepId" INTEGER NOT NULL,
    "obatId" INTEGER NOT NULL,
    "dosis" TEXT,
    "jumlah" INTEGER NOT NULL DEFAULT 1,
    "frekuensi" TEXT,
    "aturanPakai" TEXT,
    "catatan" TEXT,

    CONSTRAINT "DetailResep_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StokLog" (
    "id" SERIAL NOT NULL,
    "obatId" INTEGER NOT NULL,
    "perubahan" INTEGER NOT NULL,
    "jenis" TEXT NOT NULL,
    "keterangan" TEXT,
    "userId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StokLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Laboratorium" (
    "id" SERIAL NOT NULL,
    "kunjunganId" INTEGER NOT NULL,
    "dokterId" INTEGER,
    "jenis" TEXT NOT NULL,
    "prioritas" "PrioritasLab" NOT NULL DEFAULT 'NORMAL',
    "status" "StatusLab" NOT NULL DEFAULT 'MENUNGGU',
    "catatan" TEXT,
    "petugasId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Laboratorium_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HasilLab" (
    "id" SERIAL NOT NULL,
    "laboratoriumId" INTEGER NOT NULL,
    "pemeriksaan" TEXT NOT NULL,
    "hasil" TEXT,
    "nilaiNormal" TEXT,
    "satuan" TEXT,
    "catatan" TEXT,
    "petugasId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HasilLab_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER,
    "aksi" TEXT NOT NULL,
    "entitas" TEXT,
    "referensi" TEXT,
    "detail" TEXT,
    "ip" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE UNIQUE INDEX "Poli_kode_key" ON "Poli"("kode");

-- CreateIndex
CREATE UNIQUE INDEX "TenagaMedis_userId_key" ON "TenagaMedis"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "TenagaMedis_nip_key" ON "TenagaMedis"("nip");

-- CreateIndex
CREATE UNIQUE INDEX "Pasien_noRm_key" ON "Pasien"("noRm");

-- CreateIndex
CREATE UNIQUE INDEX "Pasien_nik_key" ON "Pasien"("nik");

-- CreateIndex
CREATE INDEX "Pasien_nama_idx" ON "Pasien"("nama");

-- CreateIndex
CREATE INDEX "Kunjungan_pasienId_idx" ON "Kunjungan"("pasienId");

-- CreateIndex
CREATE INDEX "Kunjungan_poliId_idx" ON "Kunjungan"("poliId");

-- CreateIndex
CREATE INDEX "Kunjungan_dokterId_idx" ON "Kunjungan"("dokterId");

-- CreateIndex
CREATE UNIQUE INDEX "Antrean_kunjunganId_key" ON "Antrean"("kunjunganId");

-- CreateIndex
CREATE INDEX "Antrean_poliId_status_idx" ON "Antrean"("poliId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "TandaVital_pemeriksaanId_key" ON "TandaVital"("pemeriksaanId");

-- CreateIndex
CREATE UNIQUE INDEX "Diagnosis_kode_key" ON "Diagnosis"("kode");

-- CreateIndex
CREATE UNIQUE INDEX "DiagnosisKunjungan_kunjunganId_diagnosisId_key" ON "DiagnosisKunjungan"("kunjunganId", "diagnosisId");

-- CreateIndex
CREATE UNIQUE INDEX "Tindakan_kode_key" ON "Tindakan"("kode");

-- CreateIndex
CREATE UNIQUE INDEX "TindakanKunjungan_kunjunganId_tindakanId_key" ON "TindakanKunjungan"("kunjunganId", "tindakanId");

-- CreateIndex
CREATE UNIQUE INDEX "Obat_kode_key" ON "Obat"("kode");

-- CreateIndex
CREATE INDEX "DetailResep_resepId_idx" ON "DetailResep"("resepId");

-- CreateIndex
CREATE INDEX "DetailResep_obatId_idx" ON "DetailResep"("obatId");

-- CreateIndex
CREATE INDEX "StokLog_obatId_idx" ON "StokLog"("obatId");

-- CreateIndex
CREATE INDEX "Laboratorium_status_idx" ON "Laboratorium"("status");

-- CreateIndex
CREATE INDEX "AuditLog_entitas_referensi_idx" ON "AuditLog"("entitas", "referensi");

-- AddForeignKey
ALTER TABLE "TenagaMedis" ADD CONSTRAINT "TenagaMedis_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TenagaMedis" ADD CONSTRAINT "TenagaMedis_poliId_fkey" FOREIGN KEY ("poliId") REFERENCES "Poli"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Kunjungan" ADD CONSTRAINT "Kunjungan_pasienId_fkey" FOREIGN KEY ("pasienId") REFERENCES "Pasien"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Kunjungan" ADD CONSTRAINT "Kunjungan_poliId_fkey" FOREIGN KEY ("poliId") REFERENCES "Poli"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Kunjungan" ADD CONSTRAINT "Kunjungan_dokterId_fkey" FOREIGN KEY ("dokterId") REFERENCES "TenagaMedis"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Antrean" ADD CONSTRAINT "Antrean_kunjunganId_fkey" FOREIGN KEY ("kunjunganId") REFERENCES "Kunjungan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pemeriksaan" ADD CONSTRAINT "Pemeriksaan_kunjunganId_fkey" FOREIGN KEY ("kunjunganId") REFERENCES "Kunjungan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pemeriksaan" ADD CONSTRAINT "Pemeriksaan_perawatId_fkey" FOREIGN KEY ("perawatId") REFERENCES "TenagaMedis"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pemeriksaan" ADD CONSTRAINT "Pemeriksaan_dokterId_fkey" FOREIGN KEY ("dokterId") REFERENCES "TenagaMedis"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TandaVital" ADD CONSTRAINT "TandaVital_pemeriksaanId_fkey" FOREIGN KEY ("pemeriksaanId") REFERENCES "Pemeriksaan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiagnosisKunjungan" ADD CONSTRAINT "DiagnosisKunjungan_kunjunganId_fkey" FOREIGN KEY ("kunjunganId") REFERENCES "Kunjungan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiagnosisKunjungan" ADD CONSTRAINT "DiagnosisKunjungan_diagnosisId_fkey" FOREIGN KEY ("diagnosisId") REFERENCES "Diagnosis"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TindakanKunjungan" ADD CONSTRAINT "TindakanKunjungan_kunjunganId_fkey" FOREIGN KEY ("kunjunganId") REFERENCES "Kunjungan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TindakanKunjungan" ADD CONSTRAINT "TindakanKunjungan_tindakanId_fkey" FOREIGN KEY ("tindakanId") REFERENCES "Tindakan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Resep" ADD CONSTRAINT "Resep_kunjunganId_fkey" FOREIGN KEY ("kunjunganId") REFERENCES "Kunjungan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Resep" ADD CONSTRAINT "Resep_dokterId_fkey" FOREIGN KEY ("dokterId") REFERENCES "TenagaMedis"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DetailResep" ADD CONSTRAINT "DetailResep_resepId_fkey" FOREIGN KEY ("resepId") REFERENCES "Resep"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DetailResep" ADD CONSTRAINT "DetailResep_obatId_fkey" FOREIGN KEY ("obatId") REFERENCES "Obat"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StokLog" ADD CONSTRAINT "StokLog_obatId_fkey" FOREIGN KEY ("obatId") REFERENCES "Obat"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Laboratorium" ADD CONSTRAINT "Laboratorium_kunjunganId_fkey" FOREIGN KEY ("kunjunganId") REFERENCES "Kunjungan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Laboratorium" ADD CONSTRAINT "Laboratorium_dokterId_fkey" FOREIGN KEY ("dokterId") REFERENCES "TenagaMedis"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HasilLab" ADD CONSTRAINT "HasilLab_laboratoriumId_fkey" FOREIGN KEY ("laboratoriumId") REFERENCES "Laboratorium"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HasilLab" ADD CONSTRAINT "HasilLab_petugasId_fkey" FOREIGN KEY ("petugasId") REFERENCES "TenagaMedis"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
