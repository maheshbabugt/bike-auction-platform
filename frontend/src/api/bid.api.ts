import { apiClient } from "./axios";
import type { ApiResponse } from "../types/api.types";
import type { Bid } from "../types/bid.types";

export const bidApi = {
  myBids: () => apiClient.get<ApiResponse<{ bids: Bid[] }>>("/bids/me"),
};
