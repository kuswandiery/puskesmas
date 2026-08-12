import api from "@/lib/api";
import type { ApiResponse } from "@/types";

export interface Range {
  start: string;
  end: string;
}

export interface LaporanKunjungan {
  total: number;
  perPoli: { nama: string; jumlah: number }[];
  perStatus: { status: string; jumlah: number }[];
  perPembayaran: { jenis: string; jumlah: number }[];
  rincian: any[];
  range: Range;
}

export interface LaporanDiagnosis {
  data: { kode: string; nama: string; jumlah: number }[];
  total: number;
  range: Range;
}

export interface LaporanObat {
  data: { kode: string; nama: string; stok: number; stokMinimum: number; keluar: number }[];
  range: Range;
}

export interface LaporanLab {
  total: number;
  perStatus: { status: string; jumlah: number }[];
  items: any[];
  range: Range;
}

type Period = "hari" | "minggu" | "bulan" | "tahun";

export async function getLaporanKunjungan(periode: Period, start?: string, end?: string): Promise<LaporanKunjungan> {
  const { data } = await api.get<ApiResponse<LaporanKunjungan>>("/laporan/kunjungan", { params: { periode, start, end } });
  return data.data;
}

export async function getLaporanDiagnosis(periode: Period, start?: string, end?: string): Promise<LaporanDiagnosis> {
  const { data } = await api.get<ApiResponse<LaporanDiagnosis>>("/laporan/diagnosis", { params: { periode, start, end } });
  return data.data;
}

export async function getLaporanObat(periode: Period, start?: string, end?: string): Promise<LaporanObat> {
  const { data } = await api.get<ApiResponse<LaporanObat>>("/laporan/obat", { params: { periode, start, end } });
  return data.data;
}

export async function getLaporanLab(periode: Period, start?: string, end?: string): Promise<LaporanLab> {
  const { data } = await api.get<ApiResponse<LaporanLab>>("/laporan/laboratorium", { params: { periode, start, end } });
  return data.data;
}

export function exportCsvUrl(type: string, periode: Period): string {
  const base = api.defaults.baseURL || "http://localhost:5000/api";
  return `${base}/laporan/export?type=${type}&periode=${periode}`;
}
