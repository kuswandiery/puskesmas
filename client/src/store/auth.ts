import { create } from "zustand";
import type { User } from "@/types";

interface AuthState {
  token: string | null;
  user: User | null;
  setAuth: (token: string, user: User) => void;
  setUser: (user: User | null) => void;
  logout: () => void;
}

function getStored(): { token: string | null; user: User | null } {
  try {
    const token = localStorage.getItem("epuskesmas_token");
    const user = localStorage.getItem("epuskesmas_user");
    return {
      token,
      user: user ? (JSON.parse(user) as User) : null,
    };
  } catch {
    return { token: null, user: null };
  }
}

const stored = getStored();

export const useAuthStore = create<AuthState>((set) => ({
  token: stored.token,
  user: stored.user,
  setAuth: (token, user) => {
    localStorage.setItem("epuskesmas_token", token);
    localStorage.setItem("epuskesmas_user", JSON.stringify(user));
    set({ token, user });
  },
  setUser: (user) => {
    if (user) {
      localStorage.setItem("epuskesmas_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("epuskesmas_user");
    }
    set({ user });
  },
  logout: () => {
    localStorage.removeItem("epuskesmas_token");
    localStorage.removeItem("epuskesmas_user");
    set({ token: null, user: null });
  },
}));
