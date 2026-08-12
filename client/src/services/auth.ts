import api from "@/lib/api";
import type { AuthResponse, ApiResponse, User } from "@/types";

export async function loginRequest(username: string, password: string): Promise<AuthResponse> {
  const { data } = await api.post<ApiResponse<AuthResponse>>("/auth/login", { username, password });
  return data.data;
}

export async function meRequest(): Promise<User> {
  const { data } = await api.get<ApiResponse<User>>("/auth/me");
  return data.data;
}
