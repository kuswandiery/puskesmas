export interface Poli {
  id: number;
  kode: string;
  nama: string;
  deskripsi?: string | null;
  status: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Obat {
  id: number;
  kode: string;
  nama: string;
  satuan?: string | null;
  stok: number;
  stokMinimum: number;
  expiredAt?: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface Diagnosis {
  id: number;
  kode: string;
  nama: string;
  tipe?: string | null;
  status: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Tindakan {
  id: number;
  kode: string;
  nama: string;
  tarif?: string | number | null;
  status: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TenagaMedis {
  id: number;
  nama: string;
  nip?: string | null;
  jabatan?: string | null;
  profesi?: string | null;
  poliId?: number | null;
  poli?: Poli | null;
  nomorSip?: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface Pasien {
  id: number;
  noRm: string;
  nik: string;
  nama: string;
  tempatLahir?: string | null;
  tanggalLahir?: string | null;
  gender: string;
  alamat?: string | null;
  telepon?: string | null;
  pekerjaan?: string | null;
  statusPerkawinan?: string | null;
  namaKepalaKeluarga?: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}
