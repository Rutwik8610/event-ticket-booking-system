import { BookingStatus, Role, User } from "../types";
import { ApiError, apiRequest, clearAuthToken, getAuthToken, setAuthToken } from "./apiClient";

const USER_STORAGE_KEY = "eventpass_auth_user";

export interface ApiUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterResponse {
  user: ApiUser;
}

export interface LoginResponse {
  token: string;
  user: ApiUser;
}

export type { BookingStatus };

export function getStoredUser(): User | null {
  if (typeof window === "undefined") return null;
  if (!getAuthToken()) return null;
  const raw = window.sessionStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

function setStoredUser(user: User): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

function clearStoredUser(): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(USER_STORAGE_KEY);
}

export const authService = {
  register(payload: RegisterPayload): Promise<RegisterResponse> {
    return apiRequest<RegisterResponse>("/auth/register", {
      method: "POST",
      body: payload,
    });
  },

  async login(payload: LoginPayload): Promise<LoginResponse> {
    const response = await apiRequest<LoginResponse>("/auth/login", {
      method: "POST",
      body: payload,
    });
    if (!response || typeof response.token !== "string" || !response.token || !response.user) {
      throw new ApiError("Login response did not include a valid authentication token.", 500);
    }
    setAuthToken(response.token);
    setStoredUser({
      id: response.user.id,
      name: response.user.name,
      email: response.user.email,
      role: response.user.role,
    });
    return response;
  },

  logout(): void {
    clearAuthToken();
    clearStoredUser();
  },
};
