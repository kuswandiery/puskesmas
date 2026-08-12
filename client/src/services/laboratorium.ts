import api from "@/lib/api";
import type { ApiResponse, Paginated } from "@/types";

export interface HasilItem {
  pemeriksaan: string;
  hasil?: string;
  nilaiNormal?: string;
  satuan?: string;
  catatan?: string;
}

export interface LabRow {
  id: number;
  jenis: string;
  prioritas: string;
  status: string;
  catatan?: string | null;
  createdAt: string;
  kunjungan?: any;
  hasil?: { id: number; pemeriksaan: string; hasil?: string | null; nilaiNormal?: string | null; satuan?: string | null }[];
}

export async function listLab(params: { page?: number; pageSize?: number; status?: string }): Promise<Paginated<LabRow>> {
  const { data } = await api.get<ApiResponse<Paginated<LabRow>>>("/laboratorium", { params });
  return data.data;
}

export async function createLabRequest(body: { kunjunganId: number; jenis: string; prioritas?: string; catatan?: string }): Promise<LabRow> {
  const { data } = await api.post<ApiResponse<LabRow>>("/laboratorium", body);
  return data.data;
}

export async function setLabStatus(id: number, status: string): Promise<LabRow> {
  const { data } = await api.patch<ApiResponse<LabRow>>(`/laboratorium/${id}/status`, { status });
  return data.data;
}

export async function inputLabHasil(id: number, items: HasilItem[]): Promise<LabRow> {
  const { data } = await api.patch<ApiResponse<LabRow>>(`/laboratorium/${id}/hasil`, { items });
  return data.data;
}
