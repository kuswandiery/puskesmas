import api from "@/lib/api";
import type { ApiResponse } from "@/types";

export interface DashboardStats {
  pasienHariIni: number;
  totalPasien: number;
  kunjunganHariIni: number;
  pasienMenunggu: number;
  sedangDiperiksa: number;
  totalTenagaMedis: number;
  totalObat: number;
  obatMenipis: number;
  labMenunggu: number;
}

export interface DashboardData {
  stats: DashboardStats;
  charts: {
    kunjungan7Hari: { tanggal: string; jumlah: number }[];
    perPoli: { nama: string; jumlah: number }[];
    gender: { gender: string; jumlah: number }[];
  };
  obatMenipisList: { id: number; nama: string; stok: number; stokMinimum: number; kode: string }[];
}

export async function getDashboard(): Promise<DashboardData> {
  const { data } = await api.get<ApiResponse<DashboardData>>("/dashboard");
  return data.data;
}
