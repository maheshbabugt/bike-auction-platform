import { apiClient } from "./axios";
import type { ApiResponse, Pagination } from "../types/api.types";
import type { Bike, BikeCondition, FuelType } from "../types/bike.types";

export type ListBikesParams = {
  search?: string;
  brand?: string;
  fuelType?: FuelType;
  condition?: BikeCondition;
  page?: number;
  limit?: number;
};

export type BikePayload = {
  brand: string;
  model: string;
  year: number;
  registrationNumber: string;
  kmsDriven: number;
  fuelType: FuelType;
  condition: BikeCondition;
  basePrice: number;
  imageUrl?: string;
  description?: string;
};

export const bikeApi = {
  list: (params?: ListBikesParams) =>
    apiClient.get<ApiResponse<{ items: Bike[]; pagination: Pagination }>>(
      "/bikes",
      { params },
    ),
  getById: (id: string) =>
    apiClient.get<ApiResponse<{ bike: Bike }>>(`/bikes/${id}`),
  create: (payload: BikePayload) =>
    apiClient.post<ApiResponse<{ bike: Bike }>>("/admin/bikes", payload),
  update: (id: string, payload: Partial<BikePayload>) =>
    apiClient.put<ApiResponse<{ bike: Bike }>>(`/admin/bikes/${id}`, payload),
  delete: (id: string) => apiClient.delete<ApiResponse<undefined>>(`/admin/bikes/${id}`),
};
