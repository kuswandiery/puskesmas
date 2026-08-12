import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const POLIS = [
  { kode: "UMUM", nama: "Poli Umum" },
  { kode: "GIGI", nama: "Poli Gigi" },
  { kode: "KIA", nama: "Poli KIA" },
  { kode: "ANAK", nama: "Poli Anak" },
  { kode: "LANSIA", nama: "Poli Lansia" },
  { kode: "IMUNISASI", nama: "Poli Imunisasi" },
  { kode: "KB", nama: "Poli KB" },
  { kode: "LAB", nama: "Laboratorium" },
  { kode: "APOTEK", nama: "Apotek" },
];

const DIAGNOSIS = [
  { kode: "J00", nama: "Nasofaringitis akut", tipe: "PRIMER" },
  { kode: "A09", nama: "Diare dan gastroenteritis", tipe: "PRIMER" },
  { kode: "K21.0", nama: "Refluks gastroesofageal", tipe: "PRIMER" },
  { kode: "I10", nama: "Hipertensi esensial", tipe: "PRIMER" },
  { kode: "E11", nama: "Diabetes melitus tipe 2", tipe: "PRIMER" },
  { kode: "K02", nama: "Karies gigi", tipe: "PRIMER" },
];

const TINDAKAN = [
  { kode: "TND-001", nama: "Pemeriksaan Umum", tarif: 0 },
  { kode: "TND-002", nama: "Pengambilan darah", tarif: 15000 },
  { kode: "TND-003", nama: "Tindik cabut gigi", tarif: 50000 },
  { kode: "TND-004", nama: "Pemasangan infus", tarif: 25000 },
];

const OBAT = [
  { kode: "O-001", nama: "Paracetamol 500mg", satuan: "Strip", stok: 100, stokMinimum: 20 },
  { kode: "O-002", nama: "Amoxicillin 500mg", satuan: "Strip", stok: 50, stokMinimum: 15 },
  { kode: "O-003", nama: "Ibuprofen 400mg", satuan: "Strip", stok: 10, stokMinimum: 20 },
  { kode: "O-004", nama: "Oralit", satuan: "Sachet", stok: 200, stokMinimum: 50 },
];

async function main() {
  console.log("Mulai seeding...");

  for (const p of POLIS) {
    await prisma.poli.upsert({
      where: { kode: p.kode },
      update: { nama: p.nama },
      create: p,
    });
  }

  const passwordHash = await bcrypt.hash("Admin@123", 10);

  const users: { username: string; email: string; nama: string; role: Role }[] = [
    { username: "admin", email: "admin@epuskesmas.id", nama: "Administrator", role: Role.ADMIN },
    { username: "petugas", email: "petugas@epuskesmas.id", nama: "Petugas Pendaftaran", role: Role.PETUGAS },
    { username: "dokter", email: "dokter@epuskesmas.id", nama: "Dr. Budi Santoso", role: Role.DOKTER },
    { username: "perawat", email: "perawat@epuskesmas.id", nama: "Siti Aminah", role: Role.PERAWAT },
    { username: "apoteker", email: "apoteker@epuskesmas.id", nama: "Rina Wati", role: Role.APOTEKER },
    { username: "lab", email: "lab@epuskesmas.id", nama: "Agus Salim", role: Role.LABORATORIUM },
    { username: "kepala", email: "kepala@epuskesmas.id", nama: "Kepala Puskesmas", role: Role.KEPALA_PUSKESMAS },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { username: u.username },
      update: { email: u.email, nama: u.nama, role: u.role },
      create: { ...u, passwordHash },
    });
  }

  for (const d of DIAGNOSIS) {
    await prisma.diagnosis.upsert({
      where: { kode: d.kode },
      update: { nama: d.nama, tipe: d.tipe },
      create: d,
    });
  }

  for (const t of TINDAKAN) {
    await prisma.tindakan.upsert({
      where: { kode: t.kode },
      update: { nama: t.nama, tarif: t.tarif },
      create: t,
    });
  }

  for (const o of OBAT) {
    await prisma.obat.upsert({
      where: { kode: o.kode },
      update: { nama: o.nama, satuan: o.satuan, stok: o.stok, stokMinimum: o.stokMinimum },
      create: o,
    });
  }

  const SETTINGS = [
    { key: "nama_puskesmas", value: "Puskesmas Sehat Sentosa", grup: "umum", deskripsi: "Nama puskesmas" },
    { key: "alamat", value: "Jl. Kesehatan No. 1", grup: "umum", deskripsi: "Alamat puskesmas" },
    { key: "telepon", value: "(021) 1234567", grup: "umum", deskripsi: "Nomor telepon" },
    { key: "kota", value: "Jakarta", grup: "umum", deskripsi: "Kota" },
    { key: "jam_buka", value: "07:00", grup: "operasional", deskripsi: "Jam buka layanan" },
    { key: "jam_tutup", value: "15:00", grup: "operasional", deskripsi: "Jam tutup layanan" },
    { key: "max_antrean_harian", value: "100", grup: "operasional", deskripsi: "Batas antrean per hari" },
    { key: "auto_buat_antrean", value: "true", grup: "operasional", deskripsi: "Otomatis buat nomor antrean saat pendaftaran" },
  ];

  for (const s of SETTINGS) {
    await prisma.pengaturan.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: s,
    });
  }

  console.log("Seeding selesai.");
  console.log("Akun default (password: Admin@123):");
  for (const u of users) {
    console.log(`  - ${u.username} (${u.role})`);
  }
}
main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
