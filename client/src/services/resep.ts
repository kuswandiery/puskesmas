import api from "@/lib/api";
import type { ApiResponse, Paginated } from "@/types";
import type { ResepRecord } from "@/types/pelayanan";

export interface ResepItem {
  obatId: number;
  dosis?: string;
  jumlah: number;
  frekuensi?: string;
  aturanPakai?: string;
  catatan?: string;
}

export async function listResep(params: { page?: number; pageSize?: number; status?: string }): Promise<Paginated<ResepRecord & { id: number; createdAt: string; kunjungan: any }>> {
  const { data } = await api.get<ApiResponse<Paginated<ResepRecord & { id: number; createdAt: string; kunjungan: any }>>>("/resep", { params });
  return data.data;
}

export async function createResep(body: { kunjunganId: number; catatan?: string; items: ResepItem[] }): Promise<ResepRecord & { id: number }> {
  const { data } = await api.post<ApiResponse<ResepRecord & { id: number }>>("/resep", body);
  return data.data;
}

export async function setResepStatus(id: number, status: string): Promise<ResepRecord & { id: number }> {
  const { data } = await api.patch<ApiResponse<ResepRecord & { id: number }>>(`/resep/${id}/status`, { status });
  return data.data;
}
