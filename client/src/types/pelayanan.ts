export interface Antrean {
  id: number;
  kunjunganId: number;
  nomor: number;
  poliId: number;
  status: string;
  waktuPanggil?: string | null;
  waktuMulai?: string | null;
  waktuSelesai?: string | null;
  createdAt: string;
  kunjungan?: {
    id: number;
    pasien: { id: number; noRm: string; nama: string; nik: string; gender: string };
    poli: { id: number; nama: string };
    dokter?: { id: number; nama: string } | null;
  };
}

export interface Kunjungan {
  id: number;
  pasienId: number;
  poliId: number;
  dokterId?: number | null;
  jenisPembayaran: string;
  status: string;
  tanggal: string;
  pasien?: { id: number; noRm: string; nama: string; nik: string; gender: string };
  poli?: { id: number; nama: string; kode: string };
  dokter?: { id: number; nama: string } | null;
  antrean?: Antrean | null;
  pemeriksaan?: PemeriksaanRecord[];
  diagnosis?: DiagnosisKunjunganRecord[];
  tindakan?: TindakanKunjunganRecord[];
  resep?: ResepRecord[];
  laboratorium?: LaboratoriumRecord[];
}

export interface PemeriksaanRecord {
  id: number;
  keluhan?: string | null;
  catatanDokter?: string | null;
  pemeriksaanFisik?: string | null;
  tandaVital?: {
    tekananDarah?: string | null;
    suhu?: number | null;
    nadi?: number | null;
    respirasi?: number | null;
    beratBadan?: number | null;
    tinggiBadan?: number | null;
  } | null;
}

export interface DiagnosisKunjunganRecord {
  id: number;
  utama: boolean;
  diagnosis: { kode: string; nama: string };
}

export interface TindakanKunjunganRecord {
  id: number;
  tindakan: { kode: string; nama: string };
}

export interface DetailResepRecord {
  id: number;
  dosis?: string | null;
  jumlah: number;
  frekuensi?: string | null;
  aturanPakai?: string | null;
  obat: { id: number; nama: string; kode: string; satuan?: string | null };
}

export interface ResepRecord {
  id: number;
  status: string;
  detail: DetailResepRecord[];
}

export interface HasilLabRecord {
  id: number;
  pemeriksaan: string;
  hasil?: string | null;
  nilaiNormal?: string | null;
  satuan?: string | null;
}

export interface LaboratoriumRecord {
  id: number;
  jenis: string;
  status: string;
  prioritas: string;
  hasil: HasilLabRecord[];
}

export interface PendaftaranResult {
  kunjungan: Kunjungan;
  antrean: Antrean;
}
