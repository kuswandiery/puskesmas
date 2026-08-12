import api from "@/lib/api";
import type { ApiResponse, Paginated } from "@/types";

export interface ListParams {
  page?: number;
  pageSize?: number;
  search?: string;
}

export async function listResource<T>(resource: string, params: ListParams = {}): Promise<Paginated<T>> {
  const { data } = await api.get<ApiResponse<Paginated<T>>>(`/${resource}`, { params });
  return data.data;
}

export async function getResource<T>(resource: string, id: number | string): Promise<T> {
  const { data } = await api.get<ApiResponse<T>>(`/${resource}/${id}`);
  return data.data;
}

export async function createResource<T>(resource: string, body: Record<string, unknown>): Promise<T> {
  const { data } = await api.post<ApiResponse<T>>(`/${resource}`, body);
  return data.data;
}

export async function updateResource<T>(resource: string, id: number | string, body: Record<string, unknown>): Promise<T> {
  const { data } = await api.put<ApiResponse<T>>(`/${resource}/${id}`, body);
  return data.data;
}

export async function deleteResource(resource: string, id: number | string): Promise<void> {
  await api.delete<ApiResponse<null>>(`/${resource}/${id}`);
}

export async function patchResource<T>(resource: string, id: number | string, body: Record<string, unknown>): Promise<T> {
  const { data } = await api.patch<ApiResponse<T>>(`/${resource}/${id}`, body);
  return data.data;
}
