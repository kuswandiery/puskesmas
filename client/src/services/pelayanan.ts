import api from "@/lib/api";
import type { ApiResponse, Paginated } from "@/types";
import type { Antrean, Kunjungan, PendaftaranResult } from "@/types/pelayanan";

export async function createKunjungan(body: {
  pasienId: number;
  poliId: number;
  dokterId?: number;
  jenisPembayaran: string;
}): Promise<PendaftaranResult> {
  const { data } = await api.post<ApiResponse<PendaftaranResult>>("/kunjungan", body);
  return data.data;
}

export async function listKunjungan(params: {
  page?: number;
  pageSize?: number;
  poliId?: number;
  tanggal?: string;
}): Promise<Paginated<Kunjungan>> {
  const { data } = await api.get<ApiResponse<Paginated<Kunjungan>>>("/kunjungan", { params });
  return data.data;
}

export async function listAntrean(params: {
  page?: number;
  pageSize?: number;
  poliId?: number;
  status?: string;
  tanggal?: string;
}): Promise<Paginated<Antrean>> {
  const { data } = await api.get<ApiResponse<Paginated<Antrean>>>("/antrean", { params });
  return data.data;
}

export async function getCurrentQueue(): Promise<{
  menunggu: number;
  dipanggil: Antrean[];
  diperiksa: Antrean[];
}> {
  const { data } = await api.get<ApiResponse<any>>("/antrean/current");
  return data.data;
}

export async function antreanAction(id: number, action: "panggil" | "mulai" | "selesai" | "batal" | "lewati"): Promise<Antrean> {
  const { data } = await api.patch<ApiResponse<Antrean>>(`/antrean/${id}/${action}`);
  return data.data;
}
