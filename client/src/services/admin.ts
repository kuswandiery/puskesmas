import api from "@/lib/api";
import type { ApiResponse } from "@/types";

export interface UserRow {
  id: number;
  username: string;
  email: string | null;
  nama: string;
  role: string;
  status: "AKTIF" | "NONAKTIF";
  lastLoginAt: string | null;
  createdAt: string;
  tenagaMedis: { id: number; nama: string } | null;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AuditLogRow {
  id: number;
  aksi: string;
  entitas: string | null;
  referensi: string | null;
  detail: string | null;
  ip: string | null;
  createdAt: string;
  user: { id: number; username: string; nama: string } | null;
}

export interface Notification {
  id: number;
  judul: string;
  pesan: string | null;
  tipe: string;
  isRead: boolean;
  link: string | null;
  createdAt: string;
}

export const ROLES = [
  "ADMIN",
  "PETUGAS",
  "DOKTER",
  "PERAWAT",
  "APOTEKER",
  "LABORATORIUM",
  "KEPALA_PUSKESMAS",
] as const;

export async function getUsers(params?: { page?: number; search?: string; role?: string }): Promise<Paged<UserRow>> {
  const { data } = await api.get<ApiResponse<Paged<UserRow>>>("/admin/users", { params });
  return data.data;
}

export async function createUser(payload: { username: string; email?: string; nama: string; role: string; password: string }) {
  const { data } = await api.post<ApiResponse<UserRow>>("/admin/users", payload);
  return data.data;
}

export async function updateUser(
  id: number,
  payload: { nama?: string; email?: string; role?: string; status?: string }
) {
  const { data } = await api.put<ApiResponse<UserRow>>(`/admin/users/${id}`, payload);
  return data.data;
}

export async function resetUserPassword(id: number, password: string) {
  const { data } = await api.put<ApiResponse<null>>(`/admin/users/${id}/reset-password`, { password });
  return data.data;
}

export async function deleteUser(id: number) {
  const { data } = await api.delete<ApiResponse<null>>(`/admin/users/${id}`);
  return data.data;
}

export async function getSettings(): Promise<Record<string, Record<string, string>>> {
  const { data } = await api.get<ApiResponse<Record<string, Record<string, string>>>>("/admin/settings");
  return data.data;
}

export async function updateSettings(payload: Record<string, Record<string, string>>) {
  const { data } = await api.put<ApiResponse<{ count: number }>>("/admin/settings", payload);
  return data.data;
}

export async function getAuditLogs(params?: { page?: number; search?: string }): Promise<Paged<AuditLogRow>> {
  const { data } = await api.get<ApiResponse<Paged<AuditLogRow>>>("/admin/audit-logs", { params });
  return data.data;
}

export async function getNotifications(): Promise<{ items: Notification[]; unread: number }> {
  const { data } = await api.get<ApiResponse<{ items: Notification[]; unread: number }>>("/admin/notifications");
  return data.data;
}

export async function markAllNotificationsRead() {
  const { data } = await api.put<ApiResponse<null>>("/admin/notifications/read-all");
  return data.data;
}

export async function markNotificationRead(id: number) {
  const { data } = await api.put<ApiResponse<null>>(`/admin/notifications/${id}/read`);
  return data.data;
}
