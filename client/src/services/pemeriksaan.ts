import api from "@/lib/api";
import type { ApiResponse } from "@/types";
import type { Kunjungan } from "@/types/pelayanan";

export interface TandaVitalInput {
  tekananDarah?: string;
  suhu?: number;
  nadi?: number;
  respirasi?: number;
  beratBadan?: number;
  tinggiBadan?: number;
}

export interface PemeriksaanInput {
  kunjunganId: number;
  keluhan?: string;
  riwayatPenyakit?: string;
  pemeriksaanFisik?: string;
  catatanDokter?: string;
  tandaVital?: TandaVitalInput;
  diagnosisIds?: number[];
  diagnosisUtama?: number;
  tindakanIds?: number[];
}

export interface RekamMedis {
  pasien: {
    id: number;
    noRm: string;
    nama: string;
    nik: string;
    gender: string;
    tanggalLahir?: string | null;
    alamat?: string | null;
  };
  kunjungan: Kunjungan[];
}

export async function savePemeriksaan(input: PemeriksaanInput): Promise<void> {
  await api.post<ApiResponse<null>>("/pemeriksaan", input);
}

export async function getRekamMedis(pasienId: number): Promise<RekamMedis> {
  const { data } = await api.get<ApiResponse<RekamMedis>>(`/pemeriksaan/rekam-medis/${pasienId}`);
  return data.data;
}
