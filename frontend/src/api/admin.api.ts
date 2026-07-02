import { apiClient } from "./axios";
import type { ApiResponse } from "../types/api.types";
import type { Auction } from "../types/auction.types";
import type { Bid } from "../types/bid.types";

export type DashboardStats = {
  totalBikes: number;
  totalAuctions: number;
  liveAuctions: number;
  scheduledAuctions: number;
  endedAuctions: number;
  cancelledAuctions: number;
  totalBids: number;
  recentAuctions: Auction[];
  recentBids: Bid[];
};

export const adminApi = {
  stats: () => apiClient.get<ApiResponse<DashboardStats>>("/admin/dashboard/stats"),
};
