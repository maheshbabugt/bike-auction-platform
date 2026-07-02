import { apiClient } from "./axios";
import type { ApiResponse } from "../types/api.types";
import type { AuthPayload, User } from "../types/user.types";

export type LoginRequest = {
  email: string;
  password: string;
};

export type RegisterRequest = LoginRequest & {
  name: string;
};

export const authApi = {
  login: (payload: LoginRequest) =>
    apiClient.post<ApiResponse<AuthPayload>>("/auth/login", payload),
  register: (payload: RegisterRequest) =>
    apiClient.post<ApiResponse<AuthPayload>>("/auth/register", payload),
  me: () => apiClient.get<ApiResponse<{ user: User }>>("/auth/me"),
};
