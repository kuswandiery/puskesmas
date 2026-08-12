export type Role =
  | "ADMIN"
  | "PETUGAS"
  | "DOKTER"
  | "PERAWAT"
  | "APOTEKER"
  | "LABORATORIUM"
  | "KEPALA_PUSKESMAS";

export interface User {
  id: number;
  username: string;
  email?: string | null;
  nama: string;
  role: Role;
  status: string;
  lastLoginAt?: string | null;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
