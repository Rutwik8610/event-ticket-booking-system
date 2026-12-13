import { BookingStatus, Role } from "../types";
import { apiRequest, clearAuthToken, setAuthToken } from "./apiClient";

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
    setAuthToken(response.token);
    return response;
  },

  logout(): void {
    clearAuthToken();
  },
};
